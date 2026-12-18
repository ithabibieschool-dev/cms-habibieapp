<?php

namespace App\Policies;

use App\Models\Student;
use App\Models\StudentProject;
use App\Models\User;

class StudentProjectPolicy
{
    public function create(User $user, Student $student): bool
    {
        if ($user->hasAnyRole(['Superadmin', 'Admin', 'Guru', 'Guru Wali Kelas', 'Guru Support'])) {
            return true;
        }

        return $user->hasRole('Siswa') && (int) $student->user_id === (int) $user->id;
    }

    public function update(User $user, StudentProject $project): bool
    {
        if ($user->hasAnyRole([
            'Superadmin',
            'Admin',
            'Wakil Kepala Sekolah',
            'Guru',
            'Guru Wali Kelas',
            'Guru Mata Pelajaran',
            'Guru Support',
        ])) {
            return true;
        }

        if ($user->hasRole('Siswa')) {
            return Student::where('id', $project->student_id)
                ->where('user_id', $user->id)
                ->exists();
        }

        return false;
    }
}
