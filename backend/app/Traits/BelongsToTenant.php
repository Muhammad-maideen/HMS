<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

trait BelongsToTenant
{
    public static function bootBelongsToTenant(): void
    {
        static::addGlobalScope('tenant', function (Builder $builder) {
            $tenantId = request()?->header('X-Tenant-Id');
            if (!empty($tenantId)) {
                $builder->where($builder->getModel()->getTable() . '.client_id', $tenantId);
            }
        });

        static::creating(function (Model $model) {
            $tenantId = request()?->header('X-Tenant-Id');
            if (!empty($tenantId) && empty($model->client_id)) {
                $model->client_id = $tenantId;
            }
        });
    }
}
