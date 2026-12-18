<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TrialClassTeacherRecommendation extends Model
{
    use HasFactory;

    protected $table = 'trial_class_teacher_recommendations';

    protected $fillable = [
        'trial_class_id',
        'employee_id',
        'subject_id',
        'match_score',
        'match_reasons',
        'is_selected',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'match_score' => 'integer',
            'match_reasons' => 'array',
            'is_selected' => 'boolean',
        ];
    }

    public function trialClass(): BelongsTo
    {
        return $this->belongsTo(TrialClass::class, 'trial_class_id');
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function employee(): BelongsTo
    {
        return $this->teacher();
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }
}

