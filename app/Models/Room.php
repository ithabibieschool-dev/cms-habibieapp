<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Room extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_branch_id',
        'name',
        'code',
        'type',
        'building',
        'capacity',
        'facilities',
        'description',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'capacity' => 'integer',
        'facilities' => 'array',
    ];

    protected $appends = [
        'type_label',
    ];

    /**
     * Cabang sekolah / unit tempat ruangan ini berada.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    /**
     * Jadwal pelajaran yang menggunakan ruangan ini.
     */
    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'room_id');
    }

    /**
     * Jadwal aktif di ruangan ini.
     */
    public function activeSchedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'room_id')->where('is_active', true);
    }

    /**
     * Scope ruangan aktif.
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope berdasarkan jenis ruangan.
     */
    public function scopeByType(Builder $query, string $type): Builder
    {
        return $query->where('type', $type);
    }

    /**
     * Label representasi jenis ruangan dalam bahasa Indonesia.
     */
    public function getTypeLabelAttribute(): string
    {
        return match ($this->attributes['type'] ?? null) {
            'kelas_teori' => 'Ruang Kelas Teori',
            'laboratorium' => 'Laboratorium',
            'perpustakaan' => 'Perpustakaan',
            'aula' => 'Aula & Auditorium',
            'lapangan' => 'Lapangan Olahraga',
            'studio_praktik' => 'Studio & Bengkel Praktik',
            'ruang_konseling' => 'Ruang BK & Konseling',
            default => 'Fasilitas Lainnya',
        };
    }
}
