<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DiningTable extends Model
{
    use HasFactory, BelongsToTenant;

    protected $table = 'dining_tables';

    protected $fillable = [
        'code',
        'name',
        'capacity',
        'section',
        'status',
    ];

    protected $casts = [
        'capacity' => 'integer',
    ];
}
