<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\SchoolClass;
use App\Models\Student;
use Illuminate\Database\Eloquent\Collection;

class StudentCardService
{
    public function __construct(
        protected SettingService $settingService
    ) {}

    /**
     * Format data satu siswa untuk dicetak ke kartu pelajar.
     */
    public function formatStudentCard(Student $student, ?AcademicYear $academicYear = null): array
    {
        $activeEnrollment = $student->relationLoaded('enrollments')
            ? $student->enrollments->firstWhere('status', 'aktif')
            : $student->enrollments()->where('status', 'aktif')->with('schoolClass.gradeLevel')->first();
        $currentClass = $student->currentClass ?? $activeEnrollment?->schoolClass;
        $activeYear = $academicYear ?? AcademicYear::where('is_active', true)->first();

        $identifier = $student->nisn ?: ($student->nis ?: (string) $student->id);

        return [
            'id' => $student->id,
            'name' => $student->name,
            'nisn' => $student->nisn,
            'nis' => $student->nis,
            'gender' => $student->gender,
            'birth_place' => $student->birth_place,
            'birth_date' => $student->birth_date?->format('Y-m-d'),
            'blood_type' => $student->blood_type,
            'learning_type' => $student->learning_type,
            'status' => $student->status,
            'photo_url' => $student->user?->profile_photo_url ?? null,
            'class_name' => $currentClass?->name,
            'grade_level_name' => $currentClass?->gradeLevel?->name,
            'qr_verification_url' => url("/verify-student/{$identifier}"),
            'barcode_value' => (string) $identifier,
            'academic_year_name' => $activeYear?->name,
        ];
    }

    /**
     * Ambil data lengkap kartu pelajar untuk satu rombel kelas.
     */
    public function getClassCardData(int $classId): array
    {
        $class = SchoolClass::with(['gradeLevel', 'academicYear'])->findOrFail($classId);
        $academicYear = $class->academicYear ?? AcademicYear::where('is_active', true)->first();

        // Ambil siswa aktif
        $students = Student::where('status', 'aktif')
            ->where(function ($q) use ($classId) {
                $q->where('current_class_id', $classId)
                  ->orWhereHas('enrollments', function ($en) use ($classId) {
                      $en->where('school_class_id', $classId)
                         ->where('status', 'aktif');
                  });
            })
            ->with([
                'currentClass.gradeLevel',
                'user',
                'enrollments' => fn ($q) => $q->where('status', 'aktif')->with('schoolClass.gradeLevel'),
            ])
            ->orderBy('name')
            ->get();

        $formattedStudents = $students->map(fn (Student $s) => $this->formatStudentCard($s, $academicYear))->all();

        $principal = $this->findPrincipal();

        return [
            'class' => $class,
            'academic_year' => $academicYear,
            'students' => $formattedStudents,
            'school' => $this->settingService->all(),
            'principal_name' => $principal?->name ?? 'Kepala Sekolah',
            'principal_nip' => $principal?->nip ?? '-',
        ];
    }

    /**
     * Mengambil data kepala sekolah (mengutamakan yang aktif).
     */
    protected function findPrincipal(): ?Employee
    {
        return Employee::where('type', 'kepala_sekolah')
            ->orderByDesc('is_active')
            ->first();
    }

    /**
     * Ambil data lengkap kartu pelajar untuk satu siswa tunggal.
     */
    public function getSingleCardData(Student $student): array
    {
        $student->load([
            'currentClass.gradeLevel',
            'user',
            'enrollments' => fn ($q) => $q->where('status', 'aktif')->with('schoolClass.gradeLevel'),
        ]);
        $currentClass = $student->currentClass ?? $student->enrollments->first()?->schoolClass;
        $academicYear = $currentClass?->academicYear ?? AcademicYear::where('is_active', true)->first();

        $principal = $this->findPrincipal();

        return [
            'student' => $this->formatStudentCard($student, $academicYear),
            'class' => $currentClass,
            'academic_year' => $academicYear,
            'school' => $this->settingService->all(),
            'principal_name' => $principal?->name ?? 'Kepala Sekolah',
            'principal_nip' => $principal?->nip ?? '-',
        ];
    }

    /**
     * Verifikasi keaslian kartu pelajar berdasarkan NISN, NIS, atau ID.
     */
    public function verifyStudent(string $identifier): ?array
    {
        $student = Student::where('nisn', $identifier)
            ->orWhere('nis', $identifier)
            ->orWhere('id', is_numeric($identifier) ? (int) $identifier : 0)
            ->with([
                'currentClass.gradeLevel',
                'enrollments' => fn ($q) => $q->where('status', 'aktif')->with('schoolClass.gradeLevel'),
            ])
            ->first();

        if (!$student) {
            return null;
        }

        $currentClass = $student->currentClass ?? $student->enrollments->first()?->schoolClass;
        $activeYear = AcademicYear::where('is_active', true)->first();

        return [
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'nisn' => $student->nisn,
                'nis' => $student->nis,
                'gender' => $student->gender,
                'birth_place' => $student->birth_place,
                'birth_date' => $student->birth_date?->format('d F Y'),
                'blood_type' => $student->blood_type,
                'learning_type' => $student->learning_type,
                'status' => $student->status,
                'class_name' => $currentClass?->name ?? '-',
                'grade_level_name' => $currentClass?->gradeLevel?->name ?? '-',
                'academic_year_name' => $activeYear?->name ?? '-',
            ],
            'school' => $this->settingService->all(),
            'verified_at' => now()->translatedFormat('l, d F Y H:i:s'),
        ];
    }
}
