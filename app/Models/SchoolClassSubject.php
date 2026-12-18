<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Daftar mata pelajaran khusus yang berlaku pada suatu kelas/rombel.
 */
class SchoolClassSubject extends Model
{
    use HasFactory;

    protected $table = 'school_class_subjects';

    protected $fillable = [
        'school_class_id',
        'subject_id',
        'grade_level_id',
        'hours_per_week',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'school_class_id' => 'integer',
            'subject_id' => 'integer',
            'grade_level_id' => 'integer',
            'hours_per_week' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'school_class_id');
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }

    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class, 'grade_level_id');
    }
}
