<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class OfficialLetter extends Model
{
    use HasFactory;

    protected $table = 'official_letters';

    protected $fillable = [
        'letter_template_id',
        'letter_number',
        'reference_number',
        'letter_type',
        'title',
        'student_id',
        'employee_id',
        'created_by',
        'letter_date',
        'valid_until',
        'purpose',
        'payload_data',
        'content_html',
        'verification_code',
        'qr_signature',
        'signatory_name',
        'signatory_title',
        'status',
        'cancellation_reason',
        'notes',
    ];

    protected $casts = [
        'letter_date' => 'date:Y-m-d',
        'valid_until' => 'date:Y-m-d',
        'payload_data' => 'array',
    ];

    /**
     * Boot model untuk auto-generate verification_code unik.
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function (OfficialLetter $letter) {
            if (empty($letter->verification_code)) {
                $letter->verification_code = 'VLT-' . strtoupper(Str::random(12));
            }
        });
    }

    /**
     * Templat surat yang digunakan.
     */
    public function template(): BelongsTo
    {
        return $this->belongsTo(LetterTemplate::class, 'letter_template_id');
    }

    /**
     * Siswa penerima/subjek surat (jika surat kesiswaan).
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id');
    }

    /**
     * Pegawai subjek surat (jika surat kepegawaian).
     */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    /**
     * Petugas Tata Usaha pembuat surat.
     */
    public function createdByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * URL tautan verifikasi keaslian dokumen QR publik.
     */
    public function getVerificationUrlAttribute(): string
    {
        return url('/verify-letter/' . $this->verification_code);
    }
}
