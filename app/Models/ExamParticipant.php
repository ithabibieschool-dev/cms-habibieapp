<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExamParticipant extends Model
{
    use HasFactory;

    protected $fillable = [
        'exam_schedule_id',
        'student_id',
        'financial_status',
        'unpaid_amount',
        'is_eligible',
        'dispensation_reason',
        'dispensation_target_date',
        'dispensation_approved_by',
        'dispensation_approved_at',
        'attendance_status',
        'seat_number',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'exam_schedule_id' => 'integer',
            'student_id' => 'integer',
            'unpaid_amount' => 'float',
            'is_eligible' => 'boolean',
            'dispensation_target_date' => 'date:Y-m-d',
            'dispensation_approved_by' => 'integer',
            'dispensation_approved_at' => 'datetime',
        ];
    }

    public function examSchedule(): BelongsTo
    {
        return $this->belongsTo(ExamSchedule::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dispensation_approved_by');
    }
}
