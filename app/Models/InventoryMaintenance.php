<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryMaintenance extends Model
{
    use HasFactory;

    protected $fillable = [
        'inventory_item_id',
        'maintenance_date',
        'maintenance_type',
        'technician_name',
        'cost',
        'condition_after',
        'description',
        'next_maintenance_date',
        'recorded_by_id',
    ];

    protected function casts(): array
    {
        return [
            'cost' => 'float',
            'maintenance_date' => 'date:Y-m-d',
            'next_maintenance_date' => 'date:Y-m-d',
        ];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class, 'inventory_item_id');
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by_id');
    }
}

