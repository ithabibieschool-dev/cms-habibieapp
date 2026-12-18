<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HsLearningPlan extends Model
{
    protected $fillable = [
        'student_id',
        'academic_year_id',
        'semester_id',
        'created_by',
        'title',
        'target_competencies',
        'learning_method',
        'singapore_math_cpa_stage',
        'wakasek_status',
        'wakasek_reviewed_by',
        'wakasek_notes',
        'wakasek_reviewed_at',
        'parent_agreed',
        'parent_agreed_by',
        'parent_agreement_notes',
        'parent_agreed_at',
    ];

    protected function casts(): array
    {
        return [
            'parent_agreed' => 'boolean',
            'wakasek_reviewed_at' => 'datetime',
            'parent_agreed_at' => 'datetime',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function wakasekReviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'wakasek_reviewed_by');
    }

    public function parentConsenter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_agreed_by');
    }

    public function evaluations(): HasMany
    {
        return $this->hasMany(HsEvaluation::class);
    }
}
