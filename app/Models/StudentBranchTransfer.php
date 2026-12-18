<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentBranchTransfer extends Model
{
    use HasFactory;

    protected $fillable = [
        'transfer_number',
        'student_id',
        'from_branch_id',
        'to_branch_id',
        'from_class_id',
        'to_class_id',
        'academic_year_id',
        'effective_date',
        'reason',
        'supporting_document_path',
        'status',
        'notes',
        'requested_by',
        'origin_approved_by',
        'origin_approved_at',
        'origin_notes',
        'destination_approved_by',
        'destination_approved_at',
        'destination_notes',
        'central_approved_by',
        'central_approved_at',
        'central_notes',
        'rejection_reason',
        'rejected_by',
        'rejected_at',
    ];

    protected $casts = [
        'effective_date' => 'date',
        'origin_approved_at' => 'datetime',
        'destination_approved_at' => 'datetime',
        'central_approved_at' => 'datetime',
        'rejected_at' => 'datetime',
    ];

    protected $appends = [
        'status_label',
        'status_badge',
    ];

    /**
     * Siswa yang dimutasi.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id');
    }

    /**
     * Cabang asal.
     */
    public function fromBranch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'from_branch_id');
    }

    /**
     * Cabang tujuan.
     */
    public function toBranch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'to_branch_id');
    }

    /**
     * Rombel/Kelas asal.
     */
    public function fromClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'from_class_id');
    }

    /**
     * Rombel/Kelas tujuan.
     */
    public function toClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'to_class_id');
    }

    /**
     * Tahun ajaran mutasi.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class, 'academic_year_id');
    }

    /**
     * User yang mengajukan mutasi.
     */
    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    /**
     * Approver Cabang Asal.
     */
    public function originApprover(): BelongsTo
    {
        return $this->belongsTo(User::class, 'origin_approved_by');
    }

    /**
     * Approver Cabang Tujuan.
     */
    public function destinationApprover(): BelongsTo
    {
        return $this->belongsTo(User::class, 'destination_approved_by');
    }

    /**
     * Approver Pusat / Yayasan.
     */
    public function centralApprover(): BelongsTo
    {
        return $this->belongsTo(User::class, 'central_approved_by');
    }

    /**
     * User yang menolak mutasi.
     */
    public function rejecter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'rejected_by');
    }

    /**
     * Label teks status mutasi.
     */
    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            'menunggu_persetujuan_asal' => 'Menunggu Verifikasi Asal',
            'menunggu_persetujuan_tujuan' => 'Menunggu Persetujuan Tujuan',
            'menunggu_persetujuan_pusat' => 'Menunggu Pengesahan Pusat',
            'disetujui' => 'Disetujui & Resmi Pindah',
            'ditolak' => 'Ditolak',
            'dibatalkan' => 'Dibatalkan',
            default => ucfirst(str_replace('_', ' ', $this->status)),
        };
    }

    /**
     * Badge visual status mutasi.
     */
    public function getStatusBadgeAttribute(): array
    {
        return match ($this->status) {
            'menunggu_persetujuan_asal' => ['color' => 'amber', 'label' => 'Verifikasi Cabang Asal'],
            'menunggu_persetujuan_tujuan' => ['color' => 'sky', 'label' => 'Review Cabang Tujuan'],
            'menunggu_persetujuan_pusat' => ['color' => 'indigo', 'label' => 'Pengesahan Pusat'],
            'disetujui' => ['color' => 'emerald', 'label' => 'Selesai / Pindah Resmi'],
            'ditolak' => ['color' => 'rose', 'label' => 'Permohonan Ditolak'],
            'dibatalkan' => ['color' => 'slate', 'label' => 'Dibatalkan'],
            default => ['color' => 'slate', 'label' => $this->status],
        };
    }

    /**
     * Scope mutasi yang masih menunggu persetujuan (pending).
     */
    public function scopePending(Builder $query): Builder
    {
        return $query->whereIn('status', [
            'menunggu_persetujuan_asal',
            'menunggu_persetujuan_tujuan',
            'menunggu_persetujuan_pusat',
        ]);
    }

    /**
     * Scope mutasi yang sudah disetujui.
     */
    public function scopeApproved(Builder $query): Builder
    {
        return $query->where('status', 'disetujui');
    }
}

