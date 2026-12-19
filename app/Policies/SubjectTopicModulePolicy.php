<?php

namespace App\Policies;

use App\Models\SubjectTopicModule;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class SubjectTopicModulePolicy
{
    use HandlesAuthorization;

    public function create(User $user): bool
    {
        return $user->can('academic.manage') || $user->hasAnyRole(['Superadmin', 'Admin']);
    }

    public function update(User $user, SubjectTopicModule $module): bool
    {
        return $user->can('academic.manage') || $user->hasAnyRole(['Superadmin', 'Admin']);
    }

    public function delete(User $user, SubjectTopicModule $module): bool
    {
        return $user->can('academic.manage') || $user->hasAnyRole(['Superadmin', 'Admin']);
    }
}
