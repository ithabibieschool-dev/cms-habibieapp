<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TeachingJournal extends Model
{
    use HasFactory;

    protected $table = 'teaching_journals';

    protected $fillable = [
        'academic_year_id',
        'school_class_id',
        'subject_id',
        'employee_id',
        'teaching_schedule_id',
        'journal_date',
        'start_time',
        'end_time',
        'duration_hours',
        'topic',
        'module_achievement',
        'class_obstacles',
        'documentation_photo',
        'class_narrative_raw',
        'is_published_to_parents',
    ];

    protected function casts(): array
    {
        return [
            'journal_date' => 'date:Y-m-d',
            'duration_hours' => 'float',
            'is_published_to_parents' => 'boolean',
        ];
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'school_class_id');
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(Schedule::class, 'teaching_schedule_id');
    }

    public function evaluations(): HasMany
    {
        return $this->hasMany(StudentProgressEvaluation::class, 'teaching_journal_id');
    }
}

