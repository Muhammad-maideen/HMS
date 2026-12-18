<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Combo;
use App\Models\Offer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardStatsController extends Controller
{
    public function index(): JsonResponse
    {
        $now = Carbon::now();

        $totalProducts = Product::count();
        $activeProducts = Product::where('is_active', true)->count();
        $outOfStockCount = Product::where('is_available', false)->orWhere('stock_quantity', '<=', 0)->count();
        $totalCategories = Category::where('is_active', true)->count();

        $activeOffers = Offer::where('is_active', true)
            ->where('start_time', '<=', $now)
            ->where('end_time', '>=', $now)
            ->count();

        $activeCombos = Combo::where('is_active', true)->where('is_available', true)->count();

        $totalRevenue = (float) Order::where('payment_status', 'paid')->sum('final_total');
        $todayOrders = Order::whereDate('created_at', Carbon::today())->count();
        $todayRevenue = (float) Order::whereDate('created_at', Carbon::today())->where('payment_status', 'paid')->sum('final_total');

        $outOfStockProducts = Product::with('category')
            ->where(function ($q) {
                $q->where('is_available', false)
                  ->orWhere('stock_quantity', '<=', 0);
            })
            ->get();

        // 7-day revenue & order count trend (DB-agnostic grouping)
        $revenueTrend = [];
        try {
            $startDate = Carbon::today()->subDays(6)->startOfDay();
            $recentOrders = Order::where('created_at', '>=', $startDate)
                ->get(['created_at', 'payment_status', 'final_total'])
                ->groupBy(function ($order) {
                    return Carbon::parse($order->created_at)->toDateString();
                });

            for ($i = 6; $i >= 0; $i--) {
                $dateObj = Carbon::today()->subDays($i);
                $dateStr = $dateObj->toDateString();
                $dayOrders = $recentOrders->get($dateStr, collect());
                $dayRevenue = $dayOrders->where('payment_status', 'paid')->sum('final_total');
                $revenueTrend[] = [
                    'date' => $dateStr,
                    'label' => $dateObj->format('D'),
                    'full_label' => $dateObj->format('d M'),
                    'revenue' => round((float) $dayRevenue, 2),
                    'orders' => $dayOrders->count(),
                ];
            }
        } catch (\Throwable $e) {
            $revenueTrend = [];
        }

        // Order type breakdown for Pie Chart
        $orderTypeBreakdown = [];
        try {
            $orderTypeBreakdown = Order::get(['order_type', 'payment_status', 'final_total'])
                ->groupBy(function ($order) {
                    return $order->order_type ?: 'dine-in';
                })
                ->map(function ($group, $type) {
                    return [
                        'name' => ucfirst(str_replace(['_', '-'], ' ', $type)),
                        'key' => $type,
                        'count' => $group->count(),
                        'revenue' => round((float) $group->where('payment_status', 'paid')->sum('final_total'), 2),
                    ];
                })
                ->values()
                ->all();
        } catch (\Throwable $e) {
            $orderTypeBreakdown = [];
        }

        // Payment method breakdown for Pie Chart
        $paymentMethodBreakdown = [];
        try {
            $paymentMethodBreakdown = Order::where('payment_status', 'paid')
                ->get(['payment_method', 'final_total'])
                ->groupBy(function ($order) {
                    return strtoupper($order->payment_method ?: 'CASH');
                })
                ->map(function ($group, $method) {
                    return [
                        'name' => $method,
                        'count' => $group->count(),
                        'revenue' => round((float) $group->sum('final_total'), 2),
                    ];
                })
                ->values()
                ->all();
        } catch (\Throwable $e) {
            $paymentMethodBreakdown = [];
        }

        // Real top-selling products from order_items
        $topProducts = [];
        try {
            $topItemRows = OrderItem::select(
                    'product_id',
                    'item_name',
                    DB::raw('SUM(quantity) as total_sold'),
                    DB::raw('SUM(line_total) as total_revenue')
                )
                ->whereNotNull('product_id')
                ->groupBy('product_id', 'item_name')
                ->orderByDesc('total_sold')
                ->limit(5)
                ->get();

            $productIds = $topItemRows->pluck('product_id')->filter()->unique()->values();
            $productsById = Product::with('category')->whereIn('id', $productIds)->get()->keyBy('id');

            $topProducts = $topItemRows->map(function ($item) use ($productsById) {
                    $product = $productsById->get($item->product_id);
                    return [
                        'id' => $item->product_id,
                        'name' => $product->name ?? $item->item_name,
                        'image_url' => $product->image_url ?? null,
                        'category_name' => $product->category->name ?? 'Menu',
                        'price' => $product ? ($product->offer_price ?: $product->base_price) : 0,
                        'total_sold' => (int) $item->total_sold,
                        'total_revenue' => round((float) $item->total_revenue, 2),
                    ];
                })
                ->values()
                ->all();
        } catch (\Throwable $e) {
            $topProducts = [];
        }

        return response()->json([
            'success' => true,
            'data' => [
                'total_products' => $totalProducts,
                'active_products' => $activeProducts,
                'out_of_stock_count' => $outOfStockCount,
                'total_categories' => $totalCategories,
                'active_offers' => $activeOffers,
                'active_combos' => $activeCombos,
                'total_revenue' => round($totalRevenue, 2),
                'today_orders' => $todayOrders,
                'today_revenue' => round($todayRevenue, 2),
                'out_of_stock_products' => $outOfStockProducts,
                'revenue_trend' => $revenueTrend,
                'order_type_breakdown' => $orderTypeBreakdown,
                'payment_method_breakdown' => $paymentMethodBreakdown,
                'top_products' => $topProducts,
            ],
        ]);
    }
}
