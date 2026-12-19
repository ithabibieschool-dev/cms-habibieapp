<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Student extends Model
{
    use HasFactory;

    protected $table = 'students';

    protected $fillable = [
        'user_id',
        'current_class_id',
        'grade_level_id',
        'school_branch_id',
        'nisn',
        'nis',
        'nipd',
        'nik',
        'kk_number',
        'name',
        'gender',
        'birth_place',
        'birth_date',
        'religion',
        'blood_type',
        'child_order',
        'siblings_count',
        'address',
        'province_code',
        'province_name',
        'regency_code',
        'regency_name',
        'district_code',
        'district_name',
        'village_code',
        'village_name',
        'hamlet',
        'postal_code',
        'latitude',
        'longitude',
        'distance_to_school_km',
        'phone',
        'email',
        'learning_type',
        'status',
        'admission_date',
        'previous_school',
        'medical_history',
        'weight_kg',
        'height_cm',
        'father_name',
        'father_phone',
        'father_nik',
        'father_birth_year',
        'father_education',
        'father_occupation',
        'father_income',
        'mother_name',
        'mother_phone',
        'mother_nik',
        'mother_birth_year',
        'mother_education',
        'mother_occupation',
        'mother_income',
        'guardian_name',
        'guardian_phone',
        'guardian_nik',
        'guardian_birth_year',
        'guardian_education',
        'guardian_occupation',
        'guardian_income',
        'emergency_contact_name',
        'emergency_contact_phone',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date:Y-m-d',
            'admission_date' => 'date:Y-m-d',
        ];
    }

    /**
     * Get the user login account for the student.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the student's current active class.
     */
    public function currentClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'current_class_id');
    }

    /**
     * Alias for currentClass() used by CandidateStudentController and other modules.
     */
    public function classroom(): BelongsTo
    {
        return $this->currentClass();
    }

    /**
     * Get the student's academic grade level (standar nasional).
     */
    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class, 'grade_level_id');
    }

    /**
     * Fallback accessor for parent_name.
     */
    public function getParentNameAttribute(): ?string
    {
        return $this->father_name ?: ($this->mother_name ?: $this->guardian_name);
    }

    /**
     * Fallback accessor for parent_phone.
     */
    public function getParentPhoneAttribute(): ?string
    {
        return $this->father_phone ?: ($this->mother_phone ?: ($this->guardian_phone ?: $this->phone));
    }

    /**
     * Get the school branch that this student is registered to.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    /**
     * Get class enrollment history.
     */
    public function enrollments(): HasMany
    {
        return $this->hasMany(ClassEnrollment::class);
    }

    /**
     * Get attendance records for this student.
     */
    public function attendances(): HasMany
    {
        return $this->hasMany(StudentAttendance::class);
    }

    /**
     * Get permission and sick leave records for this student.
     */
    public function leaves(): HasMany
    {
        return $this->hasMany(StudentLeave::class);
    }

    /**
     * Get assessment grades for this student.
     */
    public function grades(): HasMany
    {
        return $this->hasMany(StudentGrade::class);
    }

    /**
     * Get digital report cards for this student.
     */
    public function reports(): HasMany
    {
        return $this->hasMany(StudentReport::class);
    }

    public function reportCardSubjectGrades(): HasMany
    {
        return $this->hasMany(ReportCardSubjectGrade::class);
    }

    /**
     * Get counseling & discipline records for this student.
     */
    public function counselingRecords(): HasMany
    {
        return $this->hasMany(CounselingRecord::class);
    }

    /**
     * Get assignment submissions for this student.
     */
    public function assignmentSubmissions(): HasMany
    {
        return $this->hasMany(AssignmentSubmission::class);
    }

    /**
     * Get self-paced course topic progress records for this student.
     */
    public function topicProgress(): HasMany
    {
        return $this->hasMany(StudentTopicProgress::class);
    }

    /**
     * Get structured curriculum mastery level progress for this student.
     */
    public function levelProgress(): HasMany
    {
        return $this->hasMany(StudentLevelProgress::class);
    }

    /**
     * Get Individualized Education Plans (IEP) for this student.
     */
    public function ieps(): HasMany
    {
        return $this->hasMany(IndividualizedEducationPlan::class);
    }

    /**
     * Get portfolio work and activity logs for this student.
     */
    public function portfolios(): HasMany
    {
        return $this->hasMany(StudentPortfolio::class);
    }

    /**
     * Get 1-on-1 mentoring and consultation sessions for this student.
     */
    public function mentoringSessions(): HasMany
    {
        return $this->hasMany(MentoringSession::class);
    }

    /**
     * Tagihan keuangan siswa.
     */
    public function invoices(): HasMany
    {
        return $this->hasMany(StudentInvoice::class)->latest('invoice_date');
    }

    /**
     * Riwayat pembayaran yang dilakukan siswa.
     */
    public function payments(): HasMany
    {
        return $this->hasMany(StudentPayment::class)->latest('payment_date');
    }

    /**
     * Akun orang tua/wali siswa.
     */
    public function parents(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(User::class, 'parent_students', 'student_id', 'parent_user_id')
            ->withPivot(['relationship', 'is_primary', 'notes'])
            ->withTimestamps();
    }

    /**
     * Konfigurasi tarif khusus siswa (diskon, beasiswa, kesepakatan nominal).
     */
    public function customTariffs(): HasMany
    {
        return $this->hasMany(StudentFeeTariff::class);
    }

    /**
     * Riwayat pengajuan mutasi cabang siswa.
     */
    public function branchTransfers(): HasMany
    {
        return $this->hasMany(StudentBranchTransfer::class, 'student_id')->orderByDesc('id');
    }

    /**
     * Pengajuan mutasi cabang terkini.
     */
    public function latestBranchTransfer(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(StudentBranchTransfer::class, 'student_id')->latestOfMany();
    }

    /**
     * Pengecualian penempatan mata pelajaran lintas kelas / tingkatan.
     */
    public function subjectEnrollments(): HasMany
    {
        return $this->hasMany(StudentSubjectEnrollment::class, 'student_id');
    }
}
