<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\ClassEnrollment;
use App\Models\Student;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class StudentService
{
    /**
     * Get paginated students with filters.
     */
    public function getStudents(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = Student::query()->with([
            'currentClass.gradeLevel',
            'currentClass.homeroomTeacher',
            'gradeLevel',
            'branch',
        ]);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('nisn', 'like', "%{$search}%")
                  ->orWhere('nis', 'like', "%{$search}%")
                  ->orWhere('nik', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['learning_type'])) {
            $query->where('learning_type', $filters['learning_type']);
        }

        if (!empty($filters['class_id'])) {
            $query->where('current_class_id', $filters['class_id']);
        }

        if (!empty($filters['grade_level_id'])) {
            $query->where('grade_level_id', $filters['grade_level_id']);
        }

        if (!empty($filters['branch_id'])) {
            $query->where('school_branch_id', $filters['branch_id']);
        }

        return $query->orderBy('name')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Get summary KPI statistics of students.
     */
    public function getStats(): array
    {
        $stats = Student::toBase()
            ->selectRaw("
                COUNT(*) as total,
                COUNT(CASE WHEN status = 'aktif' THEN 1 END) as aktif,
                COUNT(CASE WHEN status = 'aktif' AND learning_type = 'reguler' THEN 1 END) as reguler,
                COUNT(CASE WHEN status = 'aktif' AND learning_type = 'homeschooling' THEN 1 END) as homeschooling,
                COUNT(CASE WHEN status = 'calon_siswa' THEN 1 END) as calon_siswa,
                COUNT(CASE WHEN status = 'lulus' THEN 1 END) as lulus
            ")
            ->first();

        return [
            'total' => (int) ($stats->total ?? 0),
            'aktif' => (int) ($stats->aktif ?? 0),
            'reguler' => (int) ($stats->reguler ?? 0),
            'homeschooling' => (int) ($stats->homeschooling ?? 0),
            'calon_siswa' => (int) ($stats->calon_siswa ?? 0),
            'lulus' => (int) ($stats->lulus ?? 0),
        ];
    }

    /**
     * Create a new student record and handle initial class enrollment.
     */
    public function createStudent(array $data): Student
    {
        return DB::transaction(function () use ($data) {
            $userId = null;

            // Buat akun user login otomatis jika email diisi
            if (!empty($data['email'])) {
                $user = User::firstOrCreate(
                    ['email' => $data['email']],
                    [
                        'name' => $data['name'],
                        'password' => Hash::make($data['nisn'] ?? Str::random(10)),
                    ]
                );

                if (!$user->hasRole('Siswa')) {
                    $user->assignRole('Siswa');
                }

                $userId = $user->id;
            }

            $data['user_id'] = $userId;
            if (empty($data['school_branch_id'])) {
                $data['school_branch_id'] = \App\Models\SchoolBranch::where('type', 'pusat')->value('id');
            }
            if (empty($data['current_class_id']) && ($data['status'] ?? 'aktif') === 'aktif') {
                $data['status'] = 'belum_ada_kelas';
            } elseif (!empty($data['current_class_id']) && ($data['status'] ?? null) === 'belum_ada_kelas') {
                $data['status'] = 'aktif';
            }
            $student = Student::create($data);

            // Jika dialokasikan ke kelas, catat enrollment untuk tahun ajaran aktif
            if (!empty($student->current_class_id)) {
                $activeYear = AcademicYear::where('is_active', true)->first();
                if ($activeYear) {
                    ClassEnrollment::create([
                        'school_class_id' => $student->current_class_id,
                        'academic_year_id' => $activeYear->id,
                        'student_id' => $student->id,
                        'status' => 'aktif',
                        'notes' => 'Pendaftaran / alokasi kelas awal',
                    ]);
                }
            }

            return $student;
        });
    }

    /**
     * Update an existing student record and handle class transfers if class changed.
     */
    public function updateStudent(Student $student, array $data): Student
    {
        return DB::transaction(function () use ($student, $data) {
            $oldClassId = $student->current_class_id;
            $newClassId = $data['current_class_id'] ?? null;

            if (empty($newClassId) && ($data['status'] ?? $student->status) === 'aktif') {
                $data['status'] = 'belum_ada_kelas';
            } elseif (!empty($newClassId) && ($data['status'] ?? $student->status) === 'belum_ada_kelas') {
                $data['status'] = 'aktif';
            }

            $student->update($data);

            // Update nama user jika ada akun terkait
            if ($student->user && !empty($data['name'])) {
                $student->user->update(['name' => $data['name']]);
            }

            // Jika kelas berubah, rekam histori enrollment baru tanpa menghapus histori lama
            if ($newClassId && $newClassId != $oldClassId) {
                $activeYear = AcademicYear::where('is_active', true)->first();
                if ($activeYear) {
                    // Tandai status kelas lama sebagai mutasi jika ada
                    ClassEnrollment::where('student_id', $student->id)
                        ->where('school_class_id', $oldClassId)
                        ->where('academic_year_id', $activeYear->id)
                        ->update(['status' => 'mutasi']);

                    ClassEnrollment::create([
                        'school_class_id' => $newClassId,
                        'academic_year_id' => $activeYear->id,
                        'student_id' => $student->id,
                        'status' => 'aktif',
                        'notes' => 'Perpindahan / pembaruan kelas',
                    ]);
                }
            }

            return $student->fresh(['currentClass.gradeLevel', 'enrollments']);
        });
    }

    /**
     * Delete student and optionally the linked login account.
     */
    public function deleteStudent(Student $student): bool
    {
        return DB::transaction(function () use ($student) {
            $user = $student->user;
            $deleted = $student->delete();

            if ($user) {
                $user->delete();
            }

            return $deleted;
        });
    }
}
