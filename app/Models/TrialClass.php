<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TrialClass extends Model
{
    use HasFactory;

    protected $table = 'trial_classes';

    protected $fillable = [
        'registration_number',
        'academic_year_id',
        'student_name',
        'gender',
        'birth_date',
        'target_grade_level_id',
        'learning_type',
        'parent_name',
        'parent_phone',
        'parent_email',
        'parent_address',
        'child_interests_notes',
        'assigned_teacher_id',
        'assigned_teacher_2_id',
        'scheduled_date',
        'scheduled_time_start',
        'scheduled_time_end',
        'session_type',
        'room_id',
        'location_notes',
        'status',
        'teacher_feedback_notes',
        'observation_sheet_data',
        'observation_document_path',
        'created_by',
    ];

    protected $casts = [
        'birth_date' => 'date',
        'scheduled_date' => 'date',
        'observation_sheet_data' => 'array',
    ];

    /**
     * Relasi ke tahun ajaran.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * Relasi ke jenjang kelas yang dituju.
     */
    public function targetGradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class, 'target_grade_level_id');
    }

    /**
     * Relasi ke guru pendamping utama yang ditugaskan.
     */
    public function assignedTeacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'assigned_teacher_id');
    }

    /**
     * Relasi ke guru pendamping kedua (opsional).
     */
    public function assignedTeacher2(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'assigned_teacher_2_id');
    }

    /**
     * Relasi ke ruangan kelas trial.
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    /**
     * Pengguna pembuat pendaftaran trial (jika diinput staf).
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Daftar surat penawaran biaya yang diterbitkan untuk trial class ini.
     */
    public function offers(): HasMany
    {
        return $this->hasMany(TrialClassOffer::class, 'trial_class_id');
    }

    /**
     * Hasil observasi diagnostik per mata pelajaran.
     */
    public function diagnostics(): HasMany
    {
        return $this->hasMany(TrialClassDiagnostic::class, 'trial_class_id');
    }

    /**
     * Rekomendasi guru-guru yang cocok berdasarkan diagnostik.
     */
    public function teacherRecommendations(): HasMany
    {
        return $this->hasMany(TrialClassTeacherRecommendation::class, 'trial_class_id')->orderByDesc('match_score');
    }

    /**
     * Guru rekomendasi yang telah dipilih.
     */
    public function selectedTeacherRecommendations(): HasMany
    {
        return $this->hasMany(TrialClassTeacherRecommendation::class, 'trial_class_id')->where('is_selected', true);
    }

    /**
     * Mengambil surat penawaran aktif / terbaru.
     */
    public function latestOffer()
    {
        return $this->hasOne(TrialClassOffer::class, 'trial_class_id')->latestOfMany();
    }

    protected $appends = [
        'child_interests',
        'teacher_notes',
        'recommendation',
        'observation_score',
    ];

    public function getChildInterestsAttribute(): ?string
    {
        return $this->child_interests_notes;
    }

    public function getTeacherNotesAttribute(): ?string
    {
        return $this->teacher_feedback_notes;
    }

    public function getRecommendationAttribute(): ?string
    {
        return $this->status === 'selesai' ? 'recommended' : null;
    }

    public function getObservationScoreAttribute(): ?int
    {
        return $this->status === 'selesai' ? 85 : null;
    }
}
