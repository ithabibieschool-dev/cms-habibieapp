<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentFeeTariff extends Model
{
    use HasFactory;

    protected $table = 'student_fee_tariffs';

    protected $fillable = [
        'student_id',
        'fee_tariff_id',
        'custom_amount',
        'notes',
        'is_active',
    ];

    protected $casts = [
        'custom_amount' => 'float',
        'is_active' => 'boolean',
    ];

    /**
     * Siswa penerima tarif khusus.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Pos tarif acuan dasar.
     */
    public function feeTariff(): BelongsTo
    {
        return $this->belongsTo(FeeTariff::class);
    }
}
