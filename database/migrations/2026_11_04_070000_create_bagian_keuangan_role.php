<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $role = Role::firstOrCreate(['name' => 'Bagian Keuangan', 'guard_name' => 'web']);

        $permissions = [
            'fees.manage',
            'payments.view',
            'payments.record',
            'students.view',
            'staff.view',
            'staff.attendance',
            'admissions.view',
            'admissions.manage',
        ];

        foreach ($permissions as $permissionName) {
            Permission::firstOrCreate(['name' => $permissionName, 'guard_name' => 'web']);
        }

        $role->syncPermissions($permissions);

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $role = Role::where('name', 'Bagian Keuangan')->where('guard_name', 'web')->first();
        if ($role) {
            $role->syncPermissions([]);
            $role->delete();
        }

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }
};

