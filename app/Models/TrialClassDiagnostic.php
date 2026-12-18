<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TrialClassDiagnostic extends Model
{
    use HasFactory;

    protected $table = 'trial_class_diagnostics';

    protected $fillable = [
        'trial_class_id',
        'subject_id',
        'current_grade_level_id',
        'recommended_grade_level_id',
        'subject_topic_id',
        'current_topic_level_id',
        'recommended_topic_level_id',
        'diagnostic_score',
        'observer_notes',
    ];

    protected function casts(): array
    {
        return [
            'diagnostic_score' => 'float',
        ];
    }

    public function trialClass(): BelongsTo
    {
        return $this->belongsTo(TrialClass::class, 'trial_class_id');
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }

    public function currentGradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class, 'current_grade_level_id');
    }

    public function recommendedGradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class, 'recommended_grade_level_id');
    }

    public function topic(): BelongsTo
    {
        return $this->belongsTo(SubjectTopic::class, 'subject_topic_id');
    }

    public function currentTopicLevel(): BelongsTo
    {
        return $this->belongsTo(TopicLevel::class, 'current_topic_level_id');
    }

    public function recommendedTopicLevel(): BelongsTo
    {
        return $this->belongsTo(TopicLevel::class, 'recommended_topic_level_id');
    }
}

