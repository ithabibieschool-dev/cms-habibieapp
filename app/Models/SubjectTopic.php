<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SubjectTopic extends Model
{
    use HasFactory;

    protected $table = 'subject_topics';

    protected $fillable = [
        'subject_id',
        'grade_level_id',
        'name',
        'code',
        'description',
        'order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'subject_id' => 'integer',
            'grade_level_id' => 'integer',
            'order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the subject that this topic belongs to.
     */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * Get the grade level where this topic is taught.
     */
    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class);
    }

    /**
     * Get the levels taught under this topic.
     */
    public function levels(): HasMany
    {
        return $this->hasMany(TopicLevel::class, 'subject_topic_id')->orderBy('rank_order');
    }

    /**
     * Get the modules under this topic.
     */
    public function modules(): HasMany
    {
        return $this->hasMany(SubjectTopicModule::class, 'subject_topic_id')->orderBy('order');
    }

    /**
     * Scope query to a specific subject and grade level.
     */
    public function scopeForSubjectAndGrade($query, int $subjectId, int $gradeLevelId)
    {
        return $query->where('subject_id', $subjectId)->where('grade_level_id', $gradeLevelId);
    }
}

