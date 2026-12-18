<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'category',
        'brand',
        'room_id',
        'total_quantity',
        'available_quantity',
        'unit',
        'condition',
        'acquisition_date',
        'unit_price',
        'maintenance_interval_days',
        'last_maintenance_date',
        'next_maintenance_date',
        'notes',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'total_quantity' => 'integer',
            'available_quantity' => 'integer',
            'unit_price' => 'float',
            'maintenance_interval_days' => 'integer',
            'acquisition_date' => 'date:Y-m-d',
            'last_maintenance_date' => 'date:Y-m-d',
            'next_maintenance_date' => 'date:Y-m-d',
            'is_active' => 'boolean',
        ];
    }

    protected $appends = ['category_label', 'condition_label'];

    public function getCategoryLabelAttribute(): string
    {
        return match ($this->category) {
            'alat_lab' => 'Alat Laboratorium & Sains',
            'elektronik_it' => 'Elektronik, IT & Multimedia',
            'buku_referensi' => 'Buku Referensi & Modul',
            'alat_olahraga' => 'Alat Olahraga',
            'alat_kesenian' => 'Alat Kesenian & Musik',
            'furnitur_sarpras' => 'Furnitur & Sarpras Ruangan',
            default => 'Perlengkapan Lainnya',
        };
    }

    public function getConditionLabelAttribute(): string
    {
        return match ($this->condition) {
            'baik' => 'Baik / Layak Pakai',
            'rusak_ringan' => 'Rusak Ringan',
            'rusak_berat' => 'Rusak Berat',
            'dalam_perbaikan' => 'Dalam Perbaikan',
            default => ucfirst((string) $this->condition),
        };
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    public function loans(): HasMany
    {
        return $this->hasMany(InventoryLoan::class);
    }

    public function maintenances(): HasMany
    {
        return $this->hasMany(InventoryMaintenance::class);
    }
}

