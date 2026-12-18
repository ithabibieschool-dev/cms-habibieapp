<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdmissionApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'admission_batch_id',
        'registration_number',
        'target_grade_level_id',
        'learning_type',
        'name',
        'gender',
        'birth_place',
        'birth_date',
        'nisn',
        'nik',
        'religion',
        'blood_type',
        'address',
        'phone',
        'email',
        'previous_school',
        'father_name',
        'father_phone',
        'father_occupation',
        'mother_name',
        'mother_phone',
        'mother_occupation',
        'guardian_name',
        'guardian_phone',
        'documents',
        'custom_fields',
        'status',
        'reviewer_id',
        'review_notes',
        'assessment_score',
        'converted_to_student_id',
    ];

    protected $casts = [
        'birth_date' => 'date',
        'documents' => 'array',
        'custom_fields' => 'array',
        'assessment_score' => 'decimal:2',
    ];

    /**
     * Relasi ke gelombang pendaftaran.
     */
    public function batch(): BelongsTo
    {
        return $this->belongsTo(AdmissionBatch::class, 'admission_batch_id');
    }

    /**
     * Relasi ke jenjang kelas yang dituju.
     */
    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class, 'target_grade_level_id');
    }

    /**
     * Alias relasi jenjang kelas yang dituju.
     */
    public function targetGradeLevel(): BelongsTo
    {
        return $this->gradeLevel();
    }

    /**
     * Staf peninjau berkas pendaftaran.
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }

    /**
     * Siswa yang terbentuk setelah konversi resmi diterima.
     */
    public function convertedStudent(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'converted_to_student_id');
    }

    /**
     * Cek apakah pendaftar sudah dikonversi ke Buku Induk Siswa.
     */
    public function getIsConvertedAttribute(): bool
    {
        return !is_null($this->converted_to_student_id);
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
}
