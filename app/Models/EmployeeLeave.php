<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeLeave extends Model
{
    use HasFactory;

    protected $table = 'employee_leaves';

    public const TYPE_CUTI_TAHUNAN = 'cuti_tahunan';
    public const TYPE_SAKIT = 'sakit';
    public const TYPE_IZIN_PENTING = 'izin_penting';
    public const TYPE_CUTI_MELAHIRKAN = 'cuti_melahirkan';
    public const TYPE_DINAS_LUAR = 'dinas_luar';

    public const STATUS_PENDING = 'menunggu_persetujuan';
    public const STATUS_APPROVED = 'disetujui';
    public const STATUS_REJECTED = 'ditolak';
    public const STATUS_CANCELLED = 'dibatalkan';

    public const LEAVE_TYPES = [
        self::TYPE_CUTI_TAHUNAN => 'Cuti Tahunan',
        self::TYPE_SAKIT => 'Sakit',
        self::TYPE_IZIN_PENTING => 'Izin Alasan Penting',
        self::TYPE_CUTI_MELAHIRKAN => 'Cuti Melahirkan',
        self::TYPE_DINAS_LUAR => 'Tugas Dinas Luar',
    ];

    public const STATUSES = [
        self::STATUS_PENDING => 'Menunggu Persetujuan',
        self::STATUS_APPROVED => 'Disetujui',
        self::STATUS_REJECTED => 'Ditolak',
        self::STATUS_CANCELLED => 'Dibatalkan',
    ];

    protected $fillable = [
        'employee_id',
        'leave_type',
        'start_date',
        'end_date',
        'total_days',
        'reason',
        'attachment_path',
        'substitute_teacher_id',
        'substitute_notes',
        'status',
        'approved_by_id',
        'approved_at',
        'rejection_reason',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
            'approved_at' => 'datetime',
            'total_days' => 'integer',
        ];
    }

    protected $appends = [
        'leave_type_label',
        'status_label',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function substituteTeacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'substitute_teacher_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_id');
    }

    public function getLeaveTypeLabelAttribute(): string
    {
        return self::LEAVE_TYPES[$this->leave_type] ?? ucfirst(str_replace('_', ' ', $this->leave_type));
    }

    public function getStatusLabelAttribute(): string
    {
        return self::STATUSES[$this->status] ?? ucfirst(str_replace('_', ' ', $this->status));
    }
}
