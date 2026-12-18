<?php

namespace App\Policies;

use App\Models\HsEvaluation;
use App\Models\ParentStudent;
use App\Models\User;

class HsEvaluationPolicy
{
    public function create(User $user): bool
    {
        return $user->hasAnyRole([
            'Superadmin',
            'Admin',
            'Wakil Kepala Sekolah',
            'Guru',
            'Guru Wali Kelas',
            'Guru Mata Pelajaran',
            'Guru Support',
        ]);
    }

    public function parentFeedback(User $user, HsEvaluation $evaluation): bool
    {
        if ($user->hasAnyRole(['Superadmin', 'Admin'])) {
            return true;
        }

        if ($user->hasRole('Orang Tua')) {
            return ParentStudent::where('parent_user_id', $user->id)
                ->where('student_id', $evaluation->student_id)
                ->exists();
        }

        return false;
    }
}
