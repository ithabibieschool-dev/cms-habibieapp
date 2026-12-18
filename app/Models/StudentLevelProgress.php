<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentLevelProgress extends Model
{
    use HasFactory;

    protected $table = 'student_level_progress';

    protected $fillable = [
        'student_id',
        'subject_id',
        'grade_level_id',
        'subject_topic_id',
        'topic_level_id',
        'employee_id',
        'academic_year_id',
        'status',
        'mastery_score',
        'started_at',
        'completed_at',
        'teacher_notes',
    ];

    protected function casts(): array
    {
        return [
            'mastery_score' => 'float',
            'started_at' => 'date:Y-m-d',
            'completed_at' => 'date:Y-m-d',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class);
    }

    public function topic(): BelongsTo
    {
        return $this->belongsTo(SubjectTopic::class, 'subject_topic_id');
    }

    public function level(): BelongsTo
    {
        return $this->belongsTo(TopicLevel::class, 'topic_level_id');
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }
}

