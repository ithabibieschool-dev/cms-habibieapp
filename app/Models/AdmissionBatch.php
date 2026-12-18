<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AdmissionBatch extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_year_id',
        'name',
        'batch_code',
        'start_date',
        'end_date',
        'quota',
        'registration_fee',
        'is_active',
        'description',
        'required_documents',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'quota' => 'integer',
        'registration_fee' => 'decimal:2',
        'is_active' => 'boolean',
        'required_documents' => 'array',
    ];

    /**
     * Relasi ke tahun ajaran.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * Seluruh aplikasi pendaftar pada gelombang ini.
     */
    public function applications(): HasMany
    {
        return $this->hasMany(AdmissionApplication::class);
    }

    /**
     * Hitung sisa kuota penerimaan.
     */
    public function getRemainingQuotaAttribute(): ?int
    {
        if ($this->quota <= 0) {
            return null; // Unlimited
        }

        $acceptedCount = $this->applications()->where('status', 'accepted')->count();

        return max(0, $this->quota - $acceptedCount);
    }

    /**
     * Cek apakah gelombang saat ini sedang terbuka.
     */
    public function getIsOpenAttribute(): bool
    {
        if (!$this->is_active) {
            return false;
        }

        $today = now()->toDateString();

        return $today >= $this->start_date->toDateString() && $today <= $this->end_date->toDateString();
    }
}
