<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentLeave extends Model
{
    use HasFactory;

    protected $table = 'student_leaves';

    public const TYPE_SAKIT = 'sakit';
    public const TYPE_IZIN = 'izin';
    public const TYPE_KEPERLUAN_KELUARGA = 'keperluan_keluarga';
    public const TYPE_DISPENSASI = 'dispensasi';

    public const STATUS_PENDING = 'menunggu_persetujuan';
    public const STATUS_APPROVED = 'disetujui';
    public const STATUS_REJECTED = 'ditolak';
    public const STATUS_CANCELLED = 'dibatalkan';

    public const PERMISSION_TYPES = [
        self::TYPE_SAKIT => 'Sakit',
        self::TYPE_IZIN => 'Izin Biasa',
        self::TYPE_KEPERLUAN_KELUARGA => 'Keperluan Keluarga',
        self::TYPE_DISPENSASI => 'Dispensasi',
    ];

    public const STATUSES = [
        self::STATUS_PENDING => 'Menunggu Persetujuan',
        self::STATUS_APPROVED => 'Disetujui',
        self::STATUS_REJECTED => 'Ditolak',
        self::STATUS_CANCELLED => 'Dibatalkan',
    ];

    protected $fillable = [
        'student_id',
        'school_class_id',
        'academic_year_id',
        'permission_type',
        'start_date',
        'end_date',
        'total_days',
        'reason',
        'attachment_path',
        'submitted_by_user_id',
        'applicant_name',
        'applicant_phone',
        'status',
        'approved_by_id',
        'approved_at',
        'rejection_reason',
        'notes',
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
        'permission_type_label',
        'status_label',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function submittedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by_user_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_id');
    }

    public function getPermissionTypeLabelAttribute(): string
    {
        return self::PERMISSION_TYPES[$this->permission_type] ?? ucfirst(str_replace('_', ' ', $this->permission_type));
    }

    public function getStatusLabelAttribute(): string
    {
        return self::STATUSES[$this->status] ?? ucfirst(str_replace('_', ' ', $this->status));
    }
}
