<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HsEvaluation extends Model
{
    protected $fillable = [
        'student_id',
        'hs_learning_plan_id',
        'evaluated_by',
        'evaluation_date',
        'subject_area',
        'cpa_stage',
        'mastery_score',
        'teacher_notes',
        'support_recommendation',
        'parent_feedback',
        'parent_rating',
        'parent_feedback_by',
        'parent_feedback_at',
    ];

    protected function casts(): array
    {
        return [
            'evaluation_date' => 'date:Y-m-d',
            'parent_feedback_at' => 'datetime',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function learningPlan(): BelongsTo
    {
        return $this->belongsTo(HsLearningPlan::class, 'hs_learning_plan_id');
    }

    public function evaluator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'evaluated_by');
    }

    public function parentResponder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_feedback_by');
    }
}
