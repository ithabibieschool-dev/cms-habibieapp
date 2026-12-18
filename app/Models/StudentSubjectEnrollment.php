<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Pengecualian penempatan mata pelajaran per siswa (lintas kelas/tingkatan atau dibebaskan).
 */
class StudentSubjectEnrollment extends Model
{
    use HasFactory;

    protected $table = 'student_subject_enrollments';

    protected $fillable = [
        'academic_year_id',
        'student_id',
        'replaced_subject_id',
        'subject_id',
        'target_school_class_id',
        'target_grade_level_id',
        'enrollment_type',
        'notes',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'academic_year_id' => 'integer',
            'student_id' => 'integer',
            'replaced_subject_id' => 'integer',
            'subject_id' => 'integer',
            'target_school_class_id' => 'integer',
            'target_grade_level_id' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function replacedSubject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'replaced_subject_id');
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }

    public function targetSchoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'target_school_class_id');
    }

    public function targetGradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class, 'target_grade_level_id');
    }
}
