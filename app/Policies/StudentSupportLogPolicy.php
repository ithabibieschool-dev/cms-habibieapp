<?php

namespace App\Policies;

use App\Models\User;

class StudentSupportLogPolicy
{
    public function create(User $user): bool
    {
        return $user->hasAnyRole([
            'Superadmin',
            'Admin',
            'Guru Support',
            'Guru Wali Kelas',
            'Guru',
        ]);
    }
}
