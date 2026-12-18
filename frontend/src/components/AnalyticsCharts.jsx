import React, { useState } from 'react';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';

/**
 * Monochrome Black & White Revenue / Orders Trend Graph (SVG)
 */
export function RevenueTrendChart({ data = [] }) {
  const [metric, setMetric] = useState('revenue'); // 'revenue' | 'orders'
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const safeData = Array.isArray(data) && data.length > 0 ? data : [];
  const values = safeData.map((d) => (metric === 'revenue' ? Number(d.revenue || 0) : Number(d.orders || 0)));
  const maxVal = Math.max(...values, 1);

  const totalRevenue = safeData.reduce((sum, d) => sum + Number(d.revenue || 0), 0);
  const totalOrders = safeData.reduce((sum, d) => sum + Number(d.orders || 0), 0);

  // SVG dimensions
  const width = 640;
  const height = 220;
  const padLeft = 48;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 32;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const points = safeData.map((d, i) => {
    const val = metric === 'revenue' ? Number(d.revenue || 0) : Number(d.orders || 0);
    const x = safeData.length > 1 ? padLeft + (i / (safeData.length - 1)) * chartW : padLeft + chartW / 2;
    const y = padTop + chartH - (val / maxVal) * chartH;
    return { x, y, val, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${padTop + chartH} L ${points[0].x} ${padTop + chartH} Z`
      : '';

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="bg-white rounded-2xl p-5 border border-neutral-200 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-100">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-black" />
            <h3 className="text-sm font-bold text-black tracking-tight">7-Day Performance Graph</h3>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            {metric === 'revenue'
              ? `₹${totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} total in last 7 days`
              : `${totalOrders} total orders in last 7 days`}
          </p>
        </div>

        {/* Monochrome Toggle */}
        <div className="inline-flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMetric('revenue')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              metric === 'revenue' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
            }`}
          >
            Revenue
          </button>
          <button
            type="button"
            onClick={() => setMetric('orders')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              metric === 'orders' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
            }`}
          >
            Orders
          </button>
        </div>
      </div>

      {safeData.length === 0 ? (
        <div className="h-[220px] flex items-center justify-center text-xs text-neutral-400">
          No trend data available yet.
        </div>
      ) : (
        <div className="relative mt-4">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-visible select-none">
            <defs>
              <linearGradient id="bwAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#000000" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines & Y-Axis Labels */}
            {gridTicks.map((t, idx) => {
              const y = padTop + chartH - t * chartH;
              const labelVal = maxVal * t;
              const formatted =
                metric === 'revenue'
                  ? labelVal >= 1000
                    ? `₹${(labelVal / 1000).toFixed(1)}k`
                    : `₹${Math.round(labelVal)}`
                  : `${Math.round(labelVal)}`;

              return (
                <g key={idx}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="#e5e5e5"
                    strokeDasharray={t === 0 ? undefined : '3 3'}
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-neutral-400 text-[10px] font-mono"
                  >
                    {formatted}
                  </text>
                </g>
              );
            })}

            {/* Area Fill */}
            <path d={areaPath} fill="url(#bwAreaGrad)" />

            {/* Crisp Black Line */}
            <path d={linePath} fill="none" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Data Points & Hover Hitboxes */}
            {points.map((p, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <g
                  key={p.date || idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  {/* Vertical guide on hover */}
                  {isHovered && (
                    <line
                      x1={p.x}
                      y1={padTop}
                      x2={p.x}
                      y2={padTop + chartH}
                      stroke="#000000"
                      strokeOpacity="0.2"
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Point circle */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 5.5 : 3.5}
                    fill={isHovered ? '#000000' : '#ffffff'}
                    stroke="#000000"
                    strokeWidth="2"
                  />

                  {/* X-axis label */}
                  <text
                    x={p.x}
                    y={height - 8}
                    textAnchor="middle"
                    className={`text-[10px] font-mono ${isHovered ? 'fill-black font-bold' : 'fill-neutral-500'}`}
                  >
                    {p.label}
                  </text>

                  {/* Invisible wider hitbox for smooth hover */}
                  <rect
                    x={p.x - 24}
                    y={padTop}
                    width={48}
                    height={chartH + 24}
                    fill="transparent"
                  />
                </g>
              );
            })}
          </svg>

          {/* Floating Black & White Tooltip */}
          {hoveredIdx !== null && points[hoveredIdx] && (
            <div
              className="absolute top-2 right-2 bg-black text-white px-3 py-2 rounded-xl shadow-lg text-xs pointer-events-none border border-neutral-800"
            >
              <div className="font-bold text-neutral-300 text-[10px] uppercase tracking-wider">
                {points[hoveredIdx].full_label}
              </div>
              <div className="font-mono font-black text-sm mt-0.5">
                ₹{Number(points[hoveredIdx].revenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-neutral-400 font-mono">
                {points[hoveredIdx].orders} {points[hoveredIdx].orders === 1 ? 'order' : 'orders'}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Monochrome Black & White Donut / Pie Chart (SVG)
 */
const MONOCHROME_PALETTE = ['#0a0a0a', '#404040', '#737373', '#a3a3a3', '#d4d4d4'];

export function MonochromePieChart({ orderTypes = [], paymentMethods = [] }) {
  const [mode, setMode] = useState('order_types'); // 'order_types' | 'payment_methods'
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const items = mode === 'order_types' ? orderTypes : paymentMethods;
  const totalCount = items.reduce((sum, item) => sum + Number(item.count || 0), 0);
  const totalRevenue = items.reduce((sum, item) => sum + Number(item.revenue || 0), 0);

  // Donut geometry
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 64;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;
  const slices = items.map((item, idx) => {
    const count = Number(item.count || 0);
    const percent = totalCount > 0 ? count / totalCount : 0;
    const dashArray = `${percent * circumference} ${circumference}`;
    const dashOffset = -cumulativePercent * circumference;
    cumulativePercent += percent;
    return {
      ...item,
      percent,
      dashArray,
      dashOffset,
      color: MONOCHROME_PALETTE[idx % MONOCHROME_PALETTE.length],
    };
  });

  const activeSlice = hoveredIdx !== null ? slices[hoveredIdx] : null;

  return (
    <div className="bg-white rounded-2xl p-5 border border-neutral-200 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-100">
        <div>
          <div className="flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-black" />
            <h3 className="text-sm font-bold text-black tracking-tight">Distribution Breakdown</h3>
          </div>
          <p className="text-xs text-neutral-500 mt-0.5">
            {mode === 'order_types' ? 'Orders by service channel' : 'Paid orders by payment method'}
          </p>
        </div>

        {/* Monochrome Toggle */}
        <div className="inline-flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setMode('order_types');
              setHoveredIdx(null);
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'order_types' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
            }`}
          >
            Channels
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('payment_methods');
              setHoveredIdx(null);
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'payment_methods' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
            }`}
          >
            Payments
          </button>
        </div>
      </div>

      {totalCount === 0 ? (
        <div className="h-[220px] flex items-center justify-center text-xs text-neutral-400">
          No order distribution data available yet.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mt-4">
          {/* SVG Donut Chart */}
          <div className="relative w-[180px] h-[180px] shrink-0">
            <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
              {/* Background ring */}
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="transparent"
                stroke="#f5f5f5"
                strokeWidth={strokeWidth}
              />

              {slices.map((slice, idx) => (
                <circle
                  key={slice.name + idx}
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="transparent"
                  stroke={slice.color}
                  strokeWidth={hoveredIdx === idx ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={slice.dashArray}
                  strokeDashoffset={slice.dashOffset}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              ))}
            </svg>

            {/* Center Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                {activeSlice ? activeSlice.name : 'Total'}
              </span>
              <span className="text-xl font-black font-mono text-black leading-tight mt-0.5">
                {activeSlice ? activeSlice.count : totalCount}
              </span>
              <span className="text-[10px] font-mono text-neutral-500">
                {activeSlice
                  ? `${Math.round(activeSlice.percent * 100)}%`
                  : `₹${Math.round(totalRevenue).toLocaleString('en-IN')}`}
              </span>
            </div>
          </div>

          {/* Monochrome Legend */}
          <div className="w-full space-y-2.5">
            {slices.map((slice, idx) => (
              <div
                key={slice.name + idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer ${
                  hoveredIdx === idx
                    ? 'bg-neutral-900 text-white border-neutral-900'
                    : 'bg-neutral-50/70 text-neutral-900 border-neutral-100 hover:border-neutral-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-sm shrink-0 border border-black/10"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="text-xs font-bold truncate">{slice.name}</span>
                </div>
                <div className="text-right shrink-0 font-mono">
                  <span className="text-xs font-black">{Math.round(slice.percent * 100)}%</span>
                  <span
                    className={`text-[10px] ml-2 ${
                      hoveredIdx === idx ? 'text-neutral-300' : 'text-neutral-500'
                    }`}
                  >
                    ({slice.count})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
