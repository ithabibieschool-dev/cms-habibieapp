<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CbtExamAnswer extends Model
{
    use HasFactory;

    protected $fillable = [
        'cbt_exam_attempt_id',
        'cbt_question_id',
        'answer_value',
        'is_correct',
        'points_earned',
        'teacher_feedback',
    ];

    protected function casts(): array
    {
        return [
            'answer_value' => 'array',
            'is_correct' => 'boolean',
            'points_earned' => 'decimal:2',
        ];
    }

    public function attempt(): BelongsTo
    {
        return $this->belongsTo(CbtExamAttempt::class, 'cbt_exam_attempt_id');
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(CbtQuestion::class, 'cbt_question_id');
    }
}

