<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MentoringSession extends Model
{
    use HasFactory;

    protected $table = 'mentoring_sessions';

    protected $fillable = [
        'student_id',
        'mentor_id',
        'academic_year_id',
        'title',
        'session_date',
        'start_time',
        'end_time',
        'session_type',
        'meeting_link',
        'location',
        'status',
        'student_notes',
        'mentor_notes',
        'action_items',
    ];

    protected $casts = [
        'session_date' => 'date',
    ];

    /**
     * Siswa yang mengikuti sesi konsultasi mentoring.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Guru pembimbing / mentor yang memandu sesi.
     */
    public function mentor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mentor_id');
    }

    /**
     * Tahun ajaran sesi mentoring.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }
}
