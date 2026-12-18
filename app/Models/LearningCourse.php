<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LearningCourse extends Model
{
    use HasFactory;

    protected $fillable = [
        'subject_id',
        'grade_level_id',
        'title',
        'description',
        'target_audience',
        'is_published',
    ];

    protected $casts = [
        'is_published' => 'boolean',
    ];

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class);
    }

    public function topics(): HasMany
    {
        return $this->hasMany(CourseTopic::class, 'course_id')->orderBy('order');
    }
}
