<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CbtExamAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'cbt_exam_id',
        'student_id',
        'started_at',
        'expires_at',
        'submitted_at',
        'question_order',
        'tab_switch_count',
        'violation_logs',
        'objective_score',
        'essay_score',
        'final_score',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'expires_at' => 'datetime',
            'submitted_at' => 'datetime',
            'question_order' => 'array',
            'tab_switch_count' => 'integer',
            'violation_logs' => 'array',
            'objective_score' => 'decimal:2',
            'essay_score' => 'decimal:2',
            'final_score' => 'decimal:2',
        ];
    }

    public function exam(): BelongsTo
    {
        return $this->belongsTo(CbtExam::class, 'cbt_exam_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function answers(): HasMany
    {
        return $this->hasMany(CbtExamAnswer::class);
    }
}

