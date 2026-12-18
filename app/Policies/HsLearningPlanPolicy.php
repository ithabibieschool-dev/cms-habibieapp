<?php

namespace App\Policies;

use App\Models\HsLearningPlan;
use App\Models\ParentStudent;
use App\Models\User;

class HsLearningPlanPolicy
{
    public function create(User $user): bool
    {
        return $user->hasAnyRole([
            'Superadmin',
            'Admin',
            'Wakil Kepala Sekolah',
            'Wakil Kurikulum',
            'Guru',
            'Guru Wali Kelas',
        ]);
    }

    public function review(User $user, HsLearningPlan $plan): bool
    {
        return $user->hasAnyRole([
            'Superadmin',
            'Admin',
            'Leader',
            'Wakil Kepala Sekolah',
            'Wakil Kurikulum',
        ]);
    }

    public function agree(User $user, HsLearningPlan $plan): bool
    {
        if ($user->hasAnyRole(['Superadmin', 'Admin'])) {
            return true;
        }

        if ($user->hasRole('Orang Tua')) {
            return ParentStudent::where('parent_user_id', $user->id)
                ->where('student_id', $plan->student_id)
                ->exists();
        }

        return false;
    }
}
