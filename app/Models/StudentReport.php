<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentReport extends Model
{
    use HasFactory;

    protected $table = 'student_reports';

    protected $fillable = [
        'student_id',
        'school_class_id',
        'academic_year_id',
        'semester_id',
        'homeroom_notes',
        'character_notes',
        'extra_curricular_notes',
        'status',
        'format_type',
        'paper_size',
        'issued_date',
        'is_locked',
        'locked_at',
        'locked_by',
        'snapshot_data',
        'school_custom_data',
        'extracurricular_data',
        'attendance_data',
    ];

    protected function casts(): array
    {
        return [
            'issued_date' => 'date:Y-m-d',
            'is_locked' => 'boolean',
            'locked_at' => 'datetime',
            'snapshot_data' => 'array',
            'school_custom_data' => 'array',
            'extracurricular_data' => 'array',
            'attendance_data' => 'array',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }
}
