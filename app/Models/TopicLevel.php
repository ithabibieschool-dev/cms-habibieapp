<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class TopicLevel extends Model
{
    use HasFactory;

    protected $table = 'topic_levels';

    protected $fillable = [
        'subject_topic_id',
        'name',
        'code',
        'rank_order',
        'teaching_scope',
        'mastery_indicators',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'subject_topic_id' => 'integer',
            'rank_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the topic that owns this level.
     */
    public function topic(): BelongsTo
    {
        return $this->belongsTo(SubjectTopic::class, 'subject_topic_id');
    }

    /**
     * Get the teachers capable of teaching this topic level.
     */
    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(Employee::class, 'employee_topic_levels')
            ->withPivot('notes')
            ->withTimestamps();
    }
}

