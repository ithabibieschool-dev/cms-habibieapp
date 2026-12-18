<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class SchoolClass extends Model
{
    use HasFactory;

    protected $table = 'school_classes';

    protected $fillable = [
        'academic_year_id',
        'school_branch_id',
        'grade_level_id',
        'homeroom_teacher_id',
        'name',
        'capacity',
    ];

    protected function casts(): array
    {
        return [
            'capacity' => 'integer',
        ];
    }

    /**
     * Get the school branch that this class belongs to.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    /**
     * Get the academic year that this class belongs to.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * Get the primary grade level of this class (legacy single-level compatibility).
     */
    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class);
    }

    /**
     * Get all academic grade levels included in this class (multi-grade support).
     */
    public function gradeLevels(): BelongsToMany
    {
        return $this->belongsToMany(GradeLevel::class, 'grade_level_school_class')
            ->orderBy('level_number');
    }

    /**
     * Get the homeroom teacher (wali kelas) assigned to this class.
     */
    public function homeroomTeacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'homeroom_teacher_id');
    }

    /**
     * Get the student enrollments for this class.
     */
    public function enrollments(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(ClassEnrollment::class);
    }

    /**
     * Get permission and leave requests for students in this class.
     */
    public function leaves(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(StudentLeave::class);
    }

    /**
     * Get currently enrolled students in this class.
     */
    public function students(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Student::class, 'current_class_id');
    }

    /**
     * Get teaching schedules for this class.
     */
    public function schedules(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Schedule::class, 'school_class_id');
    }

    /**
     * Get class-specific subjects assigned to this class.
     */
    public function classSubjects(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(SchoolClassSubject::class, 'school_class_id');
    }

    /**
     * Get subjects assigned to this class via school_class_subjects.
     */
    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'school_class_subjects')
            ->withPivot(['id', 'grade_level_id', 'hours_per_week', 'is_active'])
            ->withTimestamps();
    }
}
