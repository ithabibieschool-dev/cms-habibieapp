<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Employee extends Model
{
    use HasFactory;

    protected $table = 'employees';

    /**
     * Per-instance memoization cache for authorized class IDs keyed by academic_year_id.
     *
     * @var array<string, list<int>>
     */
    protected array $memoizedAuthorizedClassIds = [];

    /**
     * Per-instance memoization cache for authorized subject IDs keyed by class_id and academic_year_id.
     *
     * @var array<string, list<int>>
     */
    protected array $memoizedAuthorizedSubjectIds = [];

    protected $fillable = [
        'user_id',
        'nip',
        'nuptk',
        'nik',
        'name',
        'gender',
        'type',
        'employment_status',
        'phone',
        'email',
        'address',
        'specialization_notes',
        'teaching_styles',
        'max_student_capacity',
        'join_date',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'teaching_styles' => 'array',
            'max_student_capacity' => 'integer',
            'join_date' => 'date:Y-m-d',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the associated user account for system login.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the branches where this employee is assigned.
     */
    public function branches(): BelongsToMany
    {
        return $this->belongsToMany(SchoolBranch::class, 'branch_employee', 'employee_id', 'school_branch_id')
            ->withPivot(['is_primary', 'role_in_branch'])
            ->withTimestamps();
    }

    /**
     * Get the primary branch assigned to this employee.
     */
    public function getPrimaryBranchAttribute(): ?SchoolBranch
    {
        if ($this->relationLoaded('branches')) {
            return $this->branches->firstWhere('pivot.is_primary', true) ?? $this->branches->first();
        }

        return $this->branches()->wherePivot('is_primary', true)->first()
            ?? $this->branches()->first();
    }

    /**
     * Get the subjects taught by this teacher.
     */
    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'employee_subjects')
            ->withTimestamps();
    }

    /**
     * Get the grade levels taught by this teacher.
     */
    public function gradeLevels(): BelongsToMany
    {
        return $this->belongsToMany(GradeLevel::class, 'employee_grade_levels')
            ->withTimestamps();
    }

    /**
     * Get the specific topic levels taught by this teacher.
     */
    public function topicLevels(): BelongsToMany
    {
        return $this->belongsToMany(TopicLevel::class, 'employee_topic_levels')
            ->withPivot('notes')
            ->withTimestamps();
    }

    /**
     * Scope query to employees teaching a specific subject.
     */
    public function scopeTeachingSubject($query, int $subjectId)
    {
        return $query->whereHas('subjects', fn ($q) => $q->where('subjects.id', $subjectId));
    }

    /**
     * Scope query to employees teaching a specific grade level.
     */
    public function scopeTeachingGrade($query, int $gradeLevelId)
    {
        return $query->whereHas('gradeLevels', fn ($q) => $q->where('grade_levels.id', $gradeLevelId));
    }

    /**
     * Scope query to employees teaching a specific topic level.
     */
    public function scopeTeachingTopicLevel($query, int $topicLevelId)
    {
        return $query->whereHas('topicLevels', fn ($q) => $q->where('topic_levels.id', $topicLevelId));
    }

    /**
     * Get the attendance records for this employee.
     */
    public function attendances(): HasMany
    {
        return $this->hasMany(EmployeeAttendance::class);
    }

    /**
     * Get the leave and permission requests submitted by this employee.
     */
    public function leaves(): HasMany
    {
        return $this->hasMany(EmployeeLeave::class);
    }

    /**
     * Get the leave requests where this teacher is assigned as substitute (inval).
     */
    public function substituteLeaves(): HasMany
    {
        return $this->hasMany(EmployeeLeave::class, 'substitute_teacher_id');
    }

    /**
     * Get teaching schedules assigned to this teacher.
     */
    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'employee_id');
    }

    /**
     * Get the homeroom class (rombel wali kelas) led by this teacher.
     */
    public function homeroomClass(): HasOne
    {
        return $this->hasOne(SchoolClass::class, 'homeroom_teacher_id');
    }

    /**
     * Get all homeroom classes (rombel wali kelas) led by this teacher.
     */
    public function homeroomClasses(): HasMany
    {
        return $this->hasMany(SchoolClass::class, 'homeroom_teacher_id');
    }

    /**
     * Get the payroll compensation configuration for this employee.
     */
    public function payrollConfig(): HasOne
    {
        return $this->hasOne(EmployeePayrollConfig::class, 'employee_id');
    }

    /**
     * Get the cash advances (kasbon) for this employee.
     */
    public function cashAdvances(): HasMany
    {
        return $this->hasMany(EmployeeCashAdvance::class, 'employee_id');
    }

    /**
     * Get the payroll slips generated for this employee.
     */
    public function payrollSlips(): HasMany
    {
        return $this->hasMany(PayrollSlip::class, 'employee_id');
    }

    /**
     * Get the student evaluations for this teacher.
     */
    public function teacherEvaluations(): HasMany
    {
        return $this->hasMany(TeacherEvaluation::class, 'employee_id');
    }

    /**
     * Get the student level mastery progress mentored by this teacher.
     */
    public function mentoredStudentProgress(): HasMany
    {
        return $this->hasMany(StudentLevelProgress::class, 'employee_id');
    }

    /**
     * Dapatkan daftar ID kelas yang diajar oleh guru ini (termasuk kelas wali kelas).
     *
     * @return list<int>
     */
    public function getAuthorizedClassIds(?int $academicYearId = null): array
    {
        $cacheKey = (string) ($academicYearId ?? 'all');
        if (array_key_exists($cacheKey, $this->memoizedAuthorizedClassIds)) {
            return $this->memoizedAuthorizedClassIds[$cacheKey];
        }

        $query = $this->schedules()->where('is_active', true);
        if ($academicYearId) {
            $query->where('academic_year_id', $academicYearId);
        }
        $scheduledClassIds = $query->pluck('school_class_id')->all();

        // Sertakan seluruh kelas binaan jika guru ini adalah wali kelas
        $homeroomClassIds = $this->homeroomClasses()->pluck('id')->all();
        if (!empty($homeroomClassIds)) {
            $scheduledClassIds = array_merge($scheduledClassIds, $homeroomClassIds);
        }

        return $this->memoizedAuthorizedClassIds[$cacheKey] = array_values(array_unique(array_filter(array_map('intval', $scheduledClassIds))));
    }

    /**
     * Dapatkan daftar ID mata pelajaran yang diajar guru ini (opsional difilter per kelas).
     *
     * @return list<int>
     */
    public function getAuthorizedSubjectIds(?int $classId = null, ?int $academicYearId = null): array
    {
        $cacheKey = ($classId ?? 'all') . '_' . ($academicYearId ?? 'all');
        if (array_key_exists($cacheKey, $this->memoizedAuthorizedSubjectIds)) {
            return $this->memoizedAuthorizedSubjectIds[$cacheKey];
        }

        $query = $this->schedules()->where('is_active', true);
        if ($academicYearId) {
            $query->where('academic_year_id', $academicYearId);
        }
        if ($classId) {
            $query->where('school_class_id', $classId);
        }

        $subjectIds = $query->pluck('subject_id')->all();

        // Jika belum ada jadwal tapi ada master spesialisasi mata pelajaran guru
        if (empty($subjectIds) && !$classId) {
            $subjectIds = $this->subjects()->pluck('subjects.id')->all();
        }

        return $this->memoizedAuthorizedSubjectIds[$cacheKey] = array_values(array_unique(array_filter(array_map('intval', $subjectIds))));
    }

    /**
     * Cek apakah guru berhak mengelola presensi untuk kelas tertentu.
     */
    public function canManageAttendanceFor(int $classId, string $attendanceType = 'harian', ?int $subjectId = null, ?int $academicYearId = null): bool
    {
        $allowedClassIds = $this->getAuthorizedClassIds($academicYearId);
        if (!in_array($classId, $allowedClassIds, true)) {
            return false;
        }

        // Presensi harian: wali kelas atau guru yang mengajar di kelas tersebut diizinkan
        if ($attendanceType === 'harian') {
            return true;
        }

        // Presensi mapel: wajib mengajar mapel tersebut di kelas yang dimaksud
        if ($subjectId) {
            $allowedSubjectIds = $this->getAuthorizedSubjectIds($classId, $academicYearId);
            return in_array($subjectId, $allowedSubjectIds, true);
        }

        return true;
    }

    /**
     * Cek apakah guru ini adalah wali kelas dari kelas tertentu.
     */
    public function isHomeroomTeacherOf(int $classId): bool
    {
        return $this->homeroomClasses()->where('id', $classId)->exists();
    }

    /**
     * Cek apakah guru berhak mengelola nilai/rapor untuk kelas dan mapel tertentu:
     * wali kelas berhak mengelola kelas walinya; selain itu hanya mapel yang diajarnya.
     */
    public function canManageGradeFor(int $classId, int $subjectId, ?int $academicYearId = null): bool
    {
        if ($this->isHomeroomTeacherOf($classId)) {
            return true;
        }

        return $this->canTeachSubjectInClass($classId, $subjectId, $academicYearId);
    }

    /**
     * Cek apakah guru berhak mengelola buku nilai atau tugas untuk kelas dan mapel tertentu.
     */
    public function canTeachSubjectInClass(int $classId, int $subjectId, ?int $academicYearId = null): bool
    {
        $allowedClassIds = $this->getAuthorizedClassIds($academicYearId);
        if (!in_array($classId, $allowedClassIds, true)) {
            return false;
        }

        $allowedSubjectIds = $this->getAuthorizedSubjectIds($classId, $academicYearId);
        return in_array($subjectId, $allowedSubjectIds, true);
    }
}
