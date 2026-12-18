<?php

namespace App\Policies;

use App\Models\Employee;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class HsCurriculumPolicy
{
    use HandlesAuthorization;

    /**
     * Roles that have full access to manage HS Curriculum for all classes & students.
     */
    private const FULL_ACCESS_ROLES = [
        'Superadmin',
        'Admin',
        'Kepala TU',
        'Tata Kelola Non-Keuangan',
    ];

    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(array_merge(self::FULL_ACCESS_ROLES, ['Guru', 'Guru Wali Kelas']))
            || $user->can('hs_curriculum.manage');
    }

    public function manageStudent(User $user, Student $student): bool
    {
        if ($user->hasAnyRole(self::FULL_ACCESS_ROLES)) {
            return true;
        }

        if (! $user->hasAnyRole(['Guru', 'Guru Wali Kelas']) && ! $user->can('hs_curriculum.manage')) {
            return false;
        }

        $employee = $this->resolveEmployee($user);
        if (! $employee || ! $student->current_class_id) {
            return false;
        }

        return SchoolClass::where('id', $student->current_class_id)
            ->where('homeroom_teacher_id', $employee->id)
            ->exists();
    }

    public function manageClass(User $user, SchoolClass $schoolClass): bool
    {
        if ($user->hasAnyRole(self::FULL_ACCESS_ROLES)) {
            return true;
        }

        if (! $user->hasAnyRole(['Guru', 'Guru Wali Kelas']) && ! $user->can('hs_curriculum.manage')) {
            return false;
        }

        $employee = $this->resolveEmployee($user);

        return $employee !== null && (int) $schoolClass->homeroom_teacher_id === (int) $employee->id;
    }

    public function hasFullAccess(User $user): bool
    {
        return $user->hasAnyRole(self::FULL_ACCESS_ROLES);
    }

    public function resolveEmployee(User $user): ?Employee
    {
        return Employee::where('user_id', $user->id)->first()
            ?? (! empty($user->email) ? Employee::where('email', $user->email)->first() : null)
            ?? (! empty($user->name) ? Employee::where('name', $user->name)->where('type', 'guru')->first() : null);
    }
}
