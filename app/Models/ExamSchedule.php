<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ExamSchedule extends Model
{
    use HasFactory;

    protected $fillable = [
        'academic_year_id',
        'semester_id',
        'school_branch_id',
        'exam_type_id',
        'target_type',
        'school_class_id',
        'student_id',
        'subject_id',
        'supervisor_id',
        'room_id',
        'room',
        'cbt_exam_id',
        'title',
        'exam_date',
        'start_time',
        'end_time',
        'delivery_mode',
        'requires_financial_clearance',
        'status',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'academic_year_id' => 'integer',
            'semester_id' => 'integer',
            'school_branch_id' => 'integer',
            'exam_type_id' => 'integer',
            'school_class_id' => 'integer',
            'student_id' => 'integer',
            'subject_id' => 'integer',
            'supervisor_id' => 'integer',
            'room_id' => 'integer',
            'cbt_exam_id' => 'integer',
            'exam_date' => 'date:Y-m-d',
            'requires_financial_clearance' => 'boolean',
            'created_by' => 'integer',
        ];
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    public function examType(): BelongsTo
    {
        return $this->belongsTo(ExamType::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'school_class_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function supervisor(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'supervisor_id');
    }

    public function roomDetail(): BelongsTo
    {
        return $this->belongsTo(Room::class, 'room_id');
    }

    public function cbtExam(): BelongsTo
    {
        return $this->belongsTo(CbtExam::class, 'cbt_exam_id');
    }

    public function participants(): HasMany
    {
        return $this->hasMany(ExamParticipant::class)->orderBy('id');
    }
}
