<?php

namespace App\Policies;

use App\Models\ParentStudent;
use App\Models\StudentInvoice;
use App\Models\User;

class StudentInvoicePolicy
{
    public function view(User $user, StudentInvoice $studentInvoice): bool
    {
        if ($user->hasAnyPermission(['payments.view', 'payments.record'])) {
            return true;
        }

        if ($user->hasAnyRole(['Superadmin', 'Admin'])) {
            return true;
        }

        if ($user->hasRole('Siswa')) {
            return (int) $studentInvoice->student?->user_id === (int) $user->id;
        }

        if ($user->hasRole('Orang Tua')) {
            return ParentStudent::where('parent_user_id', $user->id)
                ->where('student_id', $studentInvoice->student_id)
                ->exists();
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyPermission(['payments.record'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }

    public function update(User $user, StudentInvoice $studentInvoice): bool
    {
        return $user->hasAnyPermission(['payments.record'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }

    public function recordPayment(User $user, StudentInvoice $studentInvoice): bool
    {
        return $user->hasAnyPermission(['payments.record'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }

    public function delete(User $user, StudentInvoice $studentInvoice): bool
    {
        return $user->hasAnyPermission(['payments.record'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }
}
