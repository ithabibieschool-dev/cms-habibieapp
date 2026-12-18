<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentReRegistration extends Model
{
    use HasFactory;

    protected $table = 'student_re_registrations';

    protected $fillable = [
        'student_id',
        'from_academic_year_id',
        'to_academic_year_id',
        'from_class_id',
        'to_class_id',
        'academic_status',
        'financial_status',
        'unpaid_invoices_count',
        'total_arrears_amount',
        'dispensation_reason',
        'dispensation_document',
        'dispensation_target_date',
        'approved_by',
        'approved_at',
        'registration_status',
        'notes',
        'processed_by',
        'completed_at',
    ];

    protected $casts = [
        'unpaid_invoices_count' => 'integer',
        'total_arrears_amount' => 'decimal:2',
        'dispensation_target_date' => 'date',
        'approved_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    /**
     * Siswa yang sedang didaftarkan ulang.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id');
    }

    /**
     * Tahun ajaran asal.
     */
    public function fromAcademicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class, 'from_academic_year_id');
    }

    /**
     * Tahun ajaran tujuan pendaftaran ulang.
     */
    public function toAcademicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class, 'to_academic_year_id');
    }

    /**
     * Kelas asal siswa.
     */
    public function fromClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'from_class_id');
    }

    /**
     * Kelas tujuan baru di tahun ajaran tujuan.
     */
    public function toClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'to_class_id');
    }

    /**
     * Pejabat yang menyetujui dispensasi keuangan.
     */
    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /**
     * Petugas yang memproses penempatan rombel kelas.
     */
    public function processor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'processed_by');
    }

    /**
     * Scope untuk siswa yang sudah siap ditempatkan di kelas.
     */
    public function scopeReadyForClass($query)
    {
        return $query->where('registration_status', 'ready_for_class');
    }

    /**
     * Scope untuk memfilter berdasarkan tahun ajaran tujuan.
     */
    public function scopeForYear($query, int $toYearId)
    {
        return $query->where('to_academic_year_id', $toYearId);
    }
}

