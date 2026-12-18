<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReportCardSubjectGrade extends Model
{
    use HasFactory;

    protected $table = 'report_card_subject_grades';

    protected $fillable = [
        'student_id',
        'school_class_id',
        'semester_id',
        'subject_id',
        'teacher_id',
        'final_score',
        'teacher_score',
        'predicate',
        'competence_achieved',
        'competence_improved',
        'notes',
        'updated_by_homeroom',
        'homeroom_change_reason',
    ];

    protected function casts(): array
    {
        return [
            'final_score' => 'float',
            'teacher_score' => 'float',
            'updated_by_homeroom' => 'boolean',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'school_class_id');
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'teacher_id');
    }
}

