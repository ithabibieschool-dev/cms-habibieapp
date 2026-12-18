<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\AdmissionApplication;
use App\Models\AdmissionBatch;
use App\Models\ClassEnrollment;
use App\Models\SchoolClass;
use App\Models\Student;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class AdmissionService
{
    /**
     * Ambil seluruh gelombang pendaftaran yang aktif untuk form publik.
     */
    public function getActiveBatches()
    {
        $today = now()->toDateString();

        return AdmissionBatch::with('academicYear:id,name')
            ->where('is_active', true)
            ->where('start_date', '<=', $today)
            ->where('end_date', '>=', $today)
            ->orderBy('start_date')
            ->get();
    }

    /**
     * Ambil seluruh gelombang untuk manajemen internal staf.
     */
    public function getAllBatches()
    {
        return AdmissionBatch::with('academicYear:id,name')
            ->withCount('applications')
            ->orderByDesc('id')
            ->get();
    }

    /**
     * Generate nomor registrasi pendaftaran unik.
     * Format: PPDB-YYYY-XXXX (contoh: PPDB-2026-0001)
     */
    public function generateRegistrationNumber(int $year): string
    {
        $prefix = "PPDB-{$year}-";

        $count = AdmissionApplication::where('registration_number', 'like', "{$prefix}%")->count() + 1;

        $sequence = str_pad((string) $count, 4, '0', STR_PAD_LEFT);

        return $prefix . $sequence;
    }

    /**
     * Menyimpan formulir pendaftaran calon siswa baru dari form publik.
     */
    public function registerApplicant(array $data, array $files = []): AdmissionApplication
    {
        return DB::transaction(function () use ($data, $files) {
            $batch = AdmissionBatch::findOrFail($data['admission_batch_id']);

            if (!$batch->is_open) {
                throw ValidationException::withMessages([
                    'admission_batch_id' => 'Gelombang pendaftaran yang dipilih sedang tidak aktif atau belum dibuka.',
                ]);
            }

            $year = now()->year;
            $registrationNumber = $this->generateRegistrationNumber($year);

            // Simpan dokumen pindaian yang diunggah
            $documentsList = [];
            $requiredDocs = $batch->required_documents ?: [
                'akta_kelahiran',
                'kartu_keluarga',
                'pas_foto',
            ];

            foreach ($requiredDocs as $docKey) {
                $docPath = null;
                if (isset($files[$docKey]) && $files[$docKey] instanceof UploadedFile) {
                    $docPath = $files[$docKey]->store('admissions/documents', 'public');
                }

                $docTitle = ucwords(str_replace('_', ' ', $docKey));

                $documentsList[] = [
                    'key' => $docKey,
                    'title' => $docTitle,
                    'path' => $docPath,
                    'verified' => false,
                ];
            }

            return AdmissionApplication::create([
                'admission_batch_id' => $batch->id,
                'registration_number' => $registrationNumber,
                'target_grade_level_id' => $data['target_grade_level_id'] ?? null,
                'learning_type' => $data['learning_type'] ?? 'reguler',
                'name' => $data['name'],
                'gender' => $data['gender'],
                'birth_place' => $data['birth_place'] ?? null,
                'birth_date' => $data['birth_date'],
                'nisn' => $data['nisn'] ?? null,
                'nik' => $data['nik'] ?? null,
                'religion' => $data['religion'] ?? null,
                'blood_type' => $data['blood_type'] ?? null,
                'address' => $data['address'] ?? null,
                'phone' => $data['phone'] ?? null,
                'email' => $data['email'] ?? null,
                'previous_school' => $data['previous_school'] ?? null,
                'father_name' => $data['father_name'] ?? null,
                'father_phone' => $data['father_phone'] ?? null,
                'father_occupation' => $data['father_occupation'] ?? null,
                'mother_name' => $data['mother_name'] ?? null,
                'mother_phone' => $data['mother_phone'] ?? null,
                'mother_occupation' => $data['mother_occupation'] ?? null,
                'guardian_name' => $data['guardian_name'] ?? null,
                'guardian_phone' => $data['guardian_phone'] ?? null,
                'documents' => $documentsList,
                'custom_fields' => $data['custom_fields'] ?? null,
                'status' => 'submitted',
            ]);
        });
    }

    /**
     * Cari status pendaftaran publik berdasarkan nomor registrasi dan tanggal lahir.
     */
    public function queryApplicantStatus(string $registrationNumber, string $birthDate): ?AdmissionApplication
    {
        return AdmissionApplication::with(['batch.academicYear', 'gradeLevel', 'reviewer'])
            ->where('registration_number', trim($registrationNumber))
            ->where('birth_date', $birthDate)
            ->first();
    }

    /**
     * Ambil daftar pendaftar dengan filter & pagination untuk dasbor staf.
     */
    public function getApplications(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = AdmissionApplication::with([
            'batch',
            'gradeLevel',
            'reviewer:id,name',
            'convertedStudent.currentClass',
        ])->latest('id');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('registration_number', 'like', "%{$search}%")
                    ->orWhere('nisn', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('father_name', 'like', "%{$search}%")
                    ->orWhere('mother_name', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['batch_id'])) {
            $query->where('admission_batch_id', $filters['batch_id']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['learning_type'])) {
            $query->where('learning_type', $filters['learning_type']);
        }

        if (!empty($filters['grade_level_id'])) {
            $query->where('target_grade_level_id', $filters['grade_level_id']);
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Ambil ringkasan statistik pendaftar untuk KPI card.
     */
    public function getStats(): array
    {
        $stats = AdmissionApplication::toBase()
            ->selectRaw("
                COUNT(*) as total_applications,
                COUNT(CASE WHEN status IN ('submitted', 'under_review') THEN 1 END) as pending_review,
                COUNT(CASE WHEN status = 'assessed' THEN 1 END) as assessed,
                COUNT(CASE WHEN status = 'accepted' THEN 1 END) as accepted,
                COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected
            ")
            ->first();

        return [
            'total_applications' => (int) ($stats->total_applications ?? 0),
            'pending_review' => (int) ($stats->pending_review ?? 0),
            'assessed' => (int) ($stats->assessed ?? 0),
            'accepted' => (int) ($stats->accepted ?? 0),
            'rejected' => (int) ($stats->rejected ?? 0),
        ];
    }

    /**
     * Memperbarui status seleksi berkas, catatan verifikator, atau skor asesmen.
     */
    public function updateApplicationStatus(AdmissionApplication $application, array $data, ?int $reviewerId = null): AdmissionApplication
    {
        $updateData = [
            'status' => $data['status'] ?? $application->status,
            'review_notes' => $data['review_notes'] ?? $application->review_notes,
            'assessment_score' => array_key_exists('assessment_score', $data) ? $data['assessment_score'] : $application->assessment_score,
            'reviewer_id' => $reviewerId ?: $application->reviewer_id,
        ];

        // Pembaruan status verifikasi berkas spesifik jika diberikan
        if (isset($data['verified_documents']) && is_array($data['verified_documents'])) {
            $docs = $application->documents ?: [];
            foreach ($docs as &$doc) {
                if (in_array($doc['key'], $data['verified_documents'])) {
                    $doc['verified'] = true;
                }
            }
            $updateData['documents'] = $docs;
        }

        $application->update($updateData);

        return $application;
    }

    /**
     * 1-Klik Konversi Calon Siswa Diterima menjadi Siswa Aktif di Buku Induk Siswa.
     */
    public function convertToStudent(AdmissionApplication $application, array $data): Student
    {
        if ($application->status !== 'accepted') {
            throw ValidationException::withMessages([
                'status' => 'Hanya pendaftar berstatus resmi "Diterima" (accepted) yang dapat dikonversi ke Buku Induk Siswa.',
            ]);
        }

        if ($application->converted_to_student_id) {
            throw ValidationException::withMessages([
                'status' => 'Pendaftar ini sudah pernah dikonversi ke Buku Induk Siswa.',
            ]);
        }

        return DB::transaction(function () use ($application, $data) {
            $schoolClass = SchoolClass::findOrFail($data['school_class_id']);

            // 1. Buat record Siswa Aktif baru
            $student = Student::create([
                'current_class_id' => $schoolClass->id,
                'school_branch_id' => $schoolClass->school_branch_id,
                'nis' => $data['nis'] ?? null,
                'nisn' => $application->nisn,
                'nik' => $application->nik,
                'name' => $application->name,
                'gender' => $application->gender,
                'birth_place' => $application->birth_place,
                'birth_date' => $application->birth_date,
                'religion' => $application->religion,
                'blood_type' => $application->blood_type,
                'address' => $application->address,
                'phone' => $application->phone,
                'email' => $application->email,
                'learning_type' => $application->learning_type,
                'status' => 'aktif',
                'admission_date' => now()->toDateString(),
                'medical_history' => is_array($application->custom_fields)
                    ? json_encode($application->custom_fields)
                    : null,
                'father_name' => $application->father_name,
                'father_phone' => $application->father_phone,
                'mother_name' => $application->mother_name,
                'mother_phone' => $application->mother_phone,
                'guardian_name' => $application->guardian_name,
                'guardian_phone' => $application->guardian_phone,
            ]);

            // 2. Daftarkan ke class enrollment
            $academicYearId = $schoolClass->academic_year_id ?: AcademicYear::where('is_active', true)->first()?->id;

            if ($academicYearId) {
                ClassEnrollment::create([
                    'student_id' => $student->id,
                    'school_class_id' => $schoolClass->id,
                    'academic_year_id' => $academicYearId,
                    'status' => 'aktif',
                    'notes' => 'Konversi PPDB pada ' . now()->toDateString(),
                ]);
            }

            // 3. Tautkan ID siswa ke data pendaftar
            $application->update([
                'converted_to_student_id' => $student->id,
            ]);

            return $student;
        });
    }

    /**
     * Hapus berkas pendaftar beserta dokumen fisik yang tersimpan.
     */
    public function deleteApplication(AdmissionApplication $application): void
    {
        if (is_array($application->documents)) {
            foreach ($application->documents as $doc) {
                if (!empty($doc['path']) && Storage::disk('public')->exists($doc['path'])) {
                    Storage::disk('public')->delete($doc['path']);
                }
            }
        }

        $application->delete();
    }
}
