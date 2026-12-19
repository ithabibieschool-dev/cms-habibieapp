<?php

namespace App\Policies;

use App\Models\ParentStudent;
use App\Models\Student;
use App\Models\User;

class StudentPolicy
{
    /**
     * Determine whether the user can view any student records.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasAnyPermission(['students.view', 'students.manage', 'academic.manage'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }

    /**
     * Determine whether the user can create student records.
     */
    public function create(User $user): bool
    {
        return $user->hasAnyPermission(['students.manage', 'academic.manage'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }

    /**
     * Determine whether the user can view the student's academic/portal data.
     */
    public function view(User $user, Student $student): bool
    {
        if ($user->hasAnyPermission([
            'students.view',
            'students.manage',
            'academic.coaching',
            'lms.iep.manage',
            'support.observe',
            'partner.portal',
        ])) {
            return true;
        }

        if ($user->hasAnyRole([
            'Superadmin',
            'Admin',
            'Leader',
            'Divisi IT',
            'Wakil Kepala Sekolah',
            'Wakil Kurikulum',
            'Kepala Jurusan',
            'Guru',
            'Guru Wali Kelas',
            'Guru Mata Pelajaran',
            'Guru Support',
            'Mitra Les',
        ])) {
            return true;
        }

        if ($user->hasRole('Siswa') && (int) $student->user_id === (int) $user->id) {
            return true;
        }

        if ($user->hasRole('Orang Tua')) {
            return ParentStudent::where('parent_user_id', $user->id)
                ->where('student_id', $student->id)
                ->exists();
        }

        return false;
    }

    /**
     * Determine whether the user can update the student record.
     */
    public function update(User $user, Student $student): bool
    {
        return $user->hasAnyPermission(['students.manage', 'academic.manage'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }

    /**
     * Determine whether the user can delete the student record.
     */
    public function delete(User $user, Student $student): bool
    {
        return $user->hasAnyPermission(['students.manage'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }
}
