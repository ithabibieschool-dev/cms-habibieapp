<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'staff.view',
            'staff.manage',
            'staff.attendance',
            'schedules.view',
            'schedules.manage',
            'academic.manage',
            'lms.materials.view',
            'lms.materials.manage',
            'users.manage',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        $role = Role::where('name', 'Kepala TU')->first();
        if ($role) {
            $role->givePermissionTo($permissions);
        }

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }

    public function down(): void
    {
        // Tidak mencabut permission secara otomatis saat rollback untuk keamanan operasional.
    }
};
