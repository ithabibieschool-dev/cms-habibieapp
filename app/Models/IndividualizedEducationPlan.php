<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class IndividualizedEducationPlan extends Model
{
    use HasFactory;

    protected $table = 'individualized_education_plans';

    protected $fillable = [
        'student_id',
        'academic_year_id',
        'semester_id',
        'mentor_id',
        'learning_style',
        'strengths',
        'challenges',
        'accommodations',
        'curriculum_focus',
        'status',
        'review_date',
        'parent_notes',
    ];

    protected $casts = [
        'review_date' => 'date',
    ];

    /**
     * Siswa pemilik dokumen IEP ini.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Tahun ajaran berlakunya IEP.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * Semester berlakunya IEP.
     */
    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    /**
     * Guru pembimbing / mentor IEP.
     */
    public function mentor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mentor_id');
    }

    /**
     * Daftar target capaian khusus dalam IEP ini.
     */
    public function goals(): HasMany
    {
        return $this->hasMany(IepGoal::class, 'iep_id')->orderBy('order');
    }
}
