<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentEvaluationScore extends Model
{
    use HasFactory;

    protected $table = 'student_evaluation_scores';

    protected $fillable = [
        'student_progress_evaluation_id',
        'evaluation_criterion_id',
        'score',
        'narrative',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'score' => 'integer',
        ];
    }

    public function evaluation(): BelongsTo
    {
        return $this->belongsTo(StudentProgressEvaluation::class, 'student_progress_evaluation_id');
    }

    public function criterion(): BelongsTo
    {
        return $this->belongsTo(EvaluationCriterion::class, 'evaluation_criterion_id');
    }
}

