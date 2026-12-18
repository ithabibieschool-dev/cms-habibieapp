<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentPortfolio extends Model
{
    use HasFactory;

    protected $table = 'student_portfolios';

    protected $fillable = [
        'student_id',
        'academic_year_id',
        'subject_id',
        'iep_goal_id',
        'title',
        'category',
        'activity_date',
        'description',
        'reflection',
        'media_type',
        'media_path',
        'media_url',
        'file_name',
        'file_size',
        'status',
        'reviewed_by',
        'reviewed_at',
        'teacher_feedback',
        'is_featured',
    ];

    protected $casts = [
        'activity_date' => 'date',
        'reviewed_at' => 'datetime',
        'is_featured' => 'boolean',
        'file_size' => 'integer',
    ];

    /**
     * Siswa pemilik karya portofolio.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Tahun ajaran kegiatan.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * Mata pelajaran terkait (opsional).
     */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * Sasaran target capaian IEP yang didukung portofolio ini (opsional).
     */
    public function iepGoal(): BelongsTo
    {
        return $this->belongsTo(IepGoal::class, 'iep_goal_id');
    }

    /**
     * Guru/mentor yang mengevaluasi portofolio.
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
