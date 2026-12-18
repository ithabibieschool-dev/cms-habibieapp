<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CbtExam extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'subject_id',
        'school_class_id',
        'semester_id',
        'teacher_id',
        'assessment_id',
        'duration_minutes',
        'start_time',
        'end_time',
        'randomize_questions',
        'randomize_options',
        'max_tab_switches',
        'require_fullscreen',
        'passing_score',
        'status',
        'token',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'duration_minutes' => 'integer',
            'start_time' => 'datetime',
            'end_time' => 'datetime',
            'randomize_questions' => 'boolean',
            'randomize_options' => 'boolean',
            'max_tab_switches' => 'integer',
            'require_fullscreen' => 'boolean',
            'passing_score' => 'decimal:2',
        ];
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'teacher_id');
    }

    public function assessment(): BelongsTo
    {
        return $this->belongsTo(Assessment::class);
    }

    public function questions(): HasMany
    {
        return $this->hasMany(CbtQuestion::class)->orderBy('order')->orderBy('id');
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(CbtExamAttempt::class);
    }
}

