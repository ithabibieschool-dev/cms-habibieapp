<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentProgressEvaluation extends Model
{
    use HasFactory;

    protected $table = 'student_progress_evaluations';

    protected $fillable = [
        'teaching_journal_id',
        'student_id',
        'achievement_tag',
        'raw_voice_transcript',
        'formal_narrative',
        'comprehension_score',
    ];

    protected function casts(): array
    {
        return [
            'comprehension_score' => 'integer',
        ];
    }

    public function teachingJournal(): BelongsTo
    {
        return $this->belongsTo(TeachingJournal::class, 'teaching_journal_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id');
    }

    public function criteriaScores(): HasMany
    {
        return $this->hasMany(StudentEvaluationScore::class, 'student_progress_evaluation_id');
    }
}

