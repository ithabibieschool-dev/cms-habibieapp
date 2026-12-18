<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CourseTopic extends Model
{
    use HasFactory;

    protected $fillable = [
        'course_id',
        'prerequisite_topic_id',
        'title',
        'summary',
        'content',
        'video_url',
        'estimated_minutes',
        'order',
    ];

    protected $casts = [
        'estimated_minutes' => 'integer',
        'order' => 'integer',
    ];

    public function course(): BelongsTo
    {
        return $this->belongsTo(LearningCourse::class, 'course_id');
    }

    public function prerequisite(): BelongsTo
    {
        return $this->belongsTo(CourseTopic::class, 'prerequisite_topic_id');
    }

    public function progressRecords(): HasMany
    {
        return $this->hasMany(StudentTopicProgress::class, 'course_topic_id');
    }
}
