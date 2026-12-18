<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeacherEvaluation extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'academic_year_id',
        'semester_id',
        'evaluator_type',
        'student_id',
        'parent_user_id',
        'teaching_clarity_rating',
        'pedagogical_empathy_rating',
        'responsiveness_rating',
        'classroom_management_rating',
        'average_score',
        'feedback_text',
        'is_anonymous',
    ];

    protected $casts = [
        'teaching_clarity_rating' => 'integer',
        'pedagogical_empathy_rating' => 'integer',
        'responsiveness_rating' => 'integer',
        'classroom_management_rating' => 'integer',
        'average_score' => 'decimal:2',
        'is_anonymous' => 'boolean',
    ];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function parentUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_user_id');
    }
}

