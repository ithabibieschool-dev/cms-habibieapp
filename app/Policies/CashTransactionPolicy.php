<?php

namespace App\Policies;

use App\Models\CashTransaction;
use App\Models\User;

class CashTransactionPolicy
{
    public function create(User $user): bool
    {
        return $user->hasAnyPermission(['payments.record'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }

    public function delete(User $user, CashTransaction $cashTransaction): bool
    {
        return $user->hasAnyPermission(['payments.record'])
            || $user->hasAnyRole(['Superadmin', 'Admin']);
    }
}
