<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Daftar 28 Permissions Terkelompok
        $permissions = [
            // 1. Akademik & SDM
            'academic.manage',
            'rooms.view',
            'rooms.manage',
            'staff.view',
            'staff.manage',
            'staff.attendance',
            'schedules.view',
            'schedules.manage',

            // 2. Kesiswaan & Penilaian (SIS)
            'students.view',
            'students.manage',
            'attendance.manage',
            'grades.manage',
            'report_cards.generate',
            'counseling.manage',

            // 3. LMS & Pembelajaran Fleksibel
            'lms.materials.view',
            'lms.materials.manage',
            'lms.assignments.manage',
            'lms.assignments.grade',
            'lms.self_paced.manage',
            'lms.iep.manage',
            'lms.portfolio.manage',
            'lms.mentoring.manage',

            // 4. Keuangan & SPP
            'fees.manage',
            'payments.view',
            'payments.record',

            // 5. Portal Khusus
            'parent_portal.access',
            'student_portal.access',

            // 6. Sistem, Administrasi & Tata Usaha
            'letters.view',
            'letters.manage',
            'admissions.view',
            'admissions.manage',
            're_registration.view',
            're_registration.manage',
            're_registration.dispensation',
            're_registration.assign',
            'users.manage',
            'roles.manage',
            'settings.manage',
            'branches.manage',
            'audit_logs.view',
            'backups.manage',

            // 7. Arsitektur 4 Lapisan & 11 Peran HS Manajemen
            'leader.dashboard',
            'approvals.manage',
            'it.manage',
            'governance.finance',
            'governance.operations',
            'academic.coaching',
            'support.manage',
            'support.observe',
            'partner.portal',
            'partner.attendance',
        ];

        // Buat atau temukan seluruh permissions
        foreach ($permissions as $permissionName) {
            Permission::firstOrCreate(['name' => $permissionName, 'guard_name' => 'web']);
        }

        // Mapping Default Role Presets
        $rolePresets = [
            'Superadmin' => $permissions, // Superadmin dapat semua izin

            'Admin' => [
                'academic.manage',
                'rooms.view',
                'rooms.manage',
                'staff.view',
                'staff.manage',
                'staff.attendance',
                'schedules.view',
                'schedules.manage',
                'students.view',
                'students.manage',
                'attendance.manage',
                'grades.manage',
                'report_cards.generate',
                'counseling.manage',
                'fees.manage',
                'payments.view',
                'payments.record',
                'letters.view',
                'letters.manage',
                'admissions.view',
                'admissions.manage',
                're_registration.view',
                're_registration.manage',
                're_registration.dispensation',
                're_registration.assign',
                'users.manage',
                'settings.manage',
            ],

            'Bagian Keuangan' => [
                'fees.manage',
                'payments.view',
                'payments.record',
                'students.view',
                'staff.view',
                'staff.attendance',
                'admissions.view',
                'admissions.manage',
                're_registration.view',
                're_registration.dispensation',
            ],

            'Wakil Kurikulum' => [
                'academic.manage',
                'rooms.view',
                'rooms.manage',
                'staff.view',
                'staff.manage',
                'staff.attendance',
                'schedules.view',
                'schedules.manage',
                'students.view',
                'attendance.manage',
                'grades.manage',
                'report_cards.generate',
                're_registration.view',
                're_registration.manage',
                're_registration.assign',
                'lms.materials.view',
                'lms.materials.manage',
                'lms.assignments.manage',
                'lms.assignments.grade',
                'lms.self_paced.manage',
            ],

            'Kepala Jurusan' => [
                'academic.manage',
                'rooms.view',
                'rooms.manage',
                'staff.view',
                'schedules.view',
                'schedules.manage',
                'students.view',
                'attendance.manage',
                'grades.manage',
                'report_cards.generate',
                'lms.materials.view',
                'lms.materials.manage',
                'lms.assignments.manage',
            ],

            'Guru' => [
                'rooms.view',
                'staff.view',
                'staff.attendance',
                'schedules.view',
                'students.view',
                'attendance.manage',
                'grades.manage',
                'report_cards.generate',
                'counseling.manage',
                'lms.materials.view',
                'lms.materials.manage',
                'lms.assignments.manage',
                'lms.assignments.grade',
                'lms.self_paced.manage',
                'lms.iep.manage',
                'lms.portfolio.manage',
                'lms.mentoring.manage',
                'hs_curriculum.manage',
            ],

            'Karyawan' => [
                'staff.view',
                'staff.attendance',
                'letters.view',
                'letters.manage',
                'admissions.view',
                'admissions.manage',
            ],

            'Siswa' => [
                'student_portal.access',
                'lms.materials.view',
            ],

            'Orang Tua' => [
                'parent_portal.access',
            ],

            // =========================================================================
            // ROLE RESMI ARSITEKTUR 4 LAPISAN (11 PERAN HS MANAJEMEN)
            // =========================================================================
            'Leader' => [
                'leader.dashboard',
                'approvals.manage',
                'academic.coaching',
                'rooms.view',
                'staff.view',
                'schedules.view',
                'students.view',
                'payments.view',
                'letters.view',
                'admissions.view',
                're_registration.view',
                'audit_logs.view',
            ],

            'Divisi IT' => [
                'it.manage',
                'users.manage',
                'roles.manage',
                'settings.manage',
                'audit_logs.view',
                'backups.manage',
                'academic.manage',
                'rooms.view',
                'rooms.manage',
                'staff.view',
                'students.view',
            ],

            'Kepala TU' => [
                'approvals.manage',
                'academic.manage',
                'governance.finance',
                'governance.operations',
                'fees.manage',
                'payments.view',
                'payments.record',
                'rooms.view',
                'rooms.manage',
                'staff.view',
                'staff.manage',
                'staff.attendance',
                'schedules.view',
                'schedules.manage',
                'lms.materials.view',
                'lms.materials.manage',
                'users.manage',
                'students.view',
                'students.manage',
                'letters.view',
                'letters.manage',
                'admissions.view',
                'admissions.manage',
                're_registration.view',
                're_registration.manage',
                're_registration.dispensation',
                'branches.manage',
                'audit_logs.view',
                'hs_curriculum.manage',
            ],

            'Tata Kelola Keuangan' => [
                'governance.finance',
                'fees.manage',
                'payments.view',
                'payments.record',
                'students.view',
                'staff.view',
                'staff.attendance',
                'admissions.view',
                'admissions.manage',
                're_registration.view',
                're_registration.dispensation',
            ],

            'Tata Kelola Non-Keuangan' => [
                'governance.operations',
                'rooms.view',
                'rooms.manage',
                'staff.view',
                'staff.manage',
                'staff.attendance',
                'students.view',
                'students.manage',
                'letters.view',
                'letters.manage',
                'admissions.view',
                'admissions.manage',
                're_registration.view',
                're_registration.manage',
                'hs_curriculum.manage',
            ],

            'Wakil Kepala Sekolah' => [
                'academic.coaching',
                'academic.manage',
                'rooms.view',
                'rooms.manage',
                'staff.view',
                'staff.manage',
                'staff.attendance',
                'schedules.view',
                'schedules.manage',
                'students.view',
                'attendance.manage',
                'grades.manage',
                'report_cards.generate',
                're_registration.view',
                're_registration.manage',
                're_registration.assign',
                'lms.materials.view',
                'lms.materials.manage',
                'lms.assignments.manage',
                'lms.assignments.grade',
                'lms.self_paced.manage',
                'lms.iep.manage',
                'lms.portfolio.manage',
                'lms.mentoring.manage',
            ],

            'Guru Wali Kelas' => [
                'rooms.view',
                'staff.view',
                'staff.attendance',
                'schedules.view',
                'students.view',
                'attendance.manage',
                'grades.manage',
                'report_cards.generate',
                'counseling.manage',
                'lms.materials.view',
                'lms.materials.manage',
                'lms.assignments.manage',
                'lms.assignments.grade',
                'lms.self_paced.manage',
                'lms.iep.manage',
                'lms.portfolio.manage',
                'lms.mentoring.manage',
                'hs_curriculum.manage',
            ],

            'Guru Mata Pelajaran' => [
                'rooms.view',
                'staff.view',
                'staff.attendance',
                'schedules.view',
                'students.view',
                'attendance.manage',
                'grades.manage',
                'lms.materials.view',
                'lms.materials.manage',
                'lms.assignments.manage',
                'lms.assignments.grade',
                'lms.self_paced.manage',
            ],

            'Guru Support' => [
                'support.manage',
                'support.observe',
                'students.view',
                'schedules.view',
                'staff.attendance',
                'counseling.manage',
                'lms.materials.view',
                'lms.iep.manage',
                'lms.portfolio.manage',
                'lms.mentoring.manage',
            ],

            'Mitra Les' => [
                'partner.portal',
                'partner.attendance',
                'schedules.view',
                'students.view',
                'lms.portfolio.manage',
            ],
        ];

        foreach ($rolePresets as $roleName => $presetPermissions) {
            $role = Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);
            $role->syncPermissions($presetPermissions);
        }

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }
}
