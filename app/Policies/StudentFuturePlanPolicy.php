<?php

namespace App\Policies;

use App\Models\Student;
use App\Models\User;

class StudentFuturePlanPolicy
{
    public function create(User $user, Student $student): bool
    {
        if ($user->hasAnyRole(['Superadmin', 'Admin', 'Guru', 'Guru Wali Kelas', 'Guru Support'])) {
            return true;
        }

        return $user->hasRole('Siswa') && (int) $student->user_id === (int) $user->id;
    }
}
