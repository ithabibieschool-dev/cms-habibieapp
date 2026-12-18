<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Assessment extends Model
{
    use HasFactory;

    protected $table = 'assessments';

    protected $fillable = [
        'academic_year_id',
        'semester_id',
        'school_class_id',
        'subject_id',
        'teacher_id',
        'parent_id',
        'title',
        'type',
        'weight',
        'max_score',
        'passing_score',
        'date',
        'description',
        'is_attendance_synced',
        'drop_lowest_count',
    ];

    protected function casts(): array
    {
        return [
            'parent_id' => 'integer',
            'weight' => 'float',
            'max_score' => 'float',
            'passing_score' => 'float',
            'date' => 'date:Y-m-d',
            'is_attendance_synced' => 'boolean',
            'drop_lowest_count' => 'integer',
        ];
    }

    /**
     * Get the parent assessment component (if this is a sub-component in the Grading Tree).
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Assessment::class, 'parent_id');
    }

    /**
     * Get the child sub-components under this assessment component.
     */
    public function children(): HasMany
    {
        return $this->hasMany(Assessment::class, 'parent_id');
    }

    /**
     * Get the academic year for this assessment.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * Get the semester for this assessment.
     */
    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    /**
     * Get the class for this assessment.
     */
    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    /**
     * Get the subject for this assessment.
     */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * Get the teacher who created or teaches this assessment.
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'teacher_id');
    }

    /**
     * Get all student grades for this assessment.
     */
    public function grades(): HasMany
    {
        return $this->hasMany(StudentGrade::class);
    }
}
