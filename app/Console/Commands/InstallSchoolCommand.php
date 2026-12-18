<?php

namespace App\Console\Commands;

use App\Models\Setting;
use App\Models\User;
use App\Services\SchoolPresetService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;

class InstallSchoolCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'school:install
                            {--name= : Nama resmi institusi sekolah}
                            {--preset=reguler_formal : Jenis preset (reguler_formal, homeschooling, pkbm, pesantren)}
                            {--admin-name=Super Administrator : Nama lengkap Superadmin}
                            {--admin-email=admin@sekolah.sch.id : Email login Superadmin}
                            {--admin-password= : Password akun Superadmin}
                            {--force : Jalankan instalasi tanpa konfirmasi interaktif}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Setup and initialize single-instance school management system, database, and preset';

    /**
     * Execute the console command.
     */
    public function handle(SchoolPresetService $presetService): int
    {
        $this->info('====================================================');
        $this->info('    SISTEM MANAJEMEN SEKOLAH TERPADU - INSTALLER    ');
        $this->info('====================================================');

        $isForce = (bool) $this->option('force');

        // 1. Eksekusi Migrasi Database
        $this->line('1. Menjalankan skema migrasi database...');
        Artisan::call('migrate', ['--force' => true], $this->output);

        // 2. Eksekusi Seeder Role & Permission
        $this->line('2. Menginisialisasi hak akses dan peran (RBAC)...');
        Artisan::call('db:seed', [
            '--class' => RolePermissionSeeder::class,
            '--force' => true,
        ], $this->output);

        // 3. Konfigurasi Parameter Sekolah
        $schoolName = $this->option('name') ?: ($isForce ? 'Sekolah Terpadu Nusantara' : $this->ask('Masukkan Nama Resmi Sekolah', 'Sekolah Terpadu Nusantara'));
        $preset = $this->option('preset') ?: ($isForce ? 'reguler_formal' : $this->choice('Pilih Preset Sistem Sekolah', array_keys(SchoolPresetService::PRESETS), 0));

        $adminName = $this->option('admin-name') ?: 'Super Administrator';
        $adminEmail = $this->option('admin-email') ?: 'admin@sekolah.sch.id';
        $adminPassword = (string) $this->option('admin-password');
        if (empty($adminPassword)) {
            if ($isForce) {
                $adminPassword = 'Password123!';
            } else {
                $entered = $this->secret('Masukkan Password Superadmin (default: Password123!)');
                $adminPassword = !empty($entered) ? (string) $entered : 'Password123!';
            }
        }

        // 4. Terapkan Preset dan Nama Sekolah
        $this->line("3. Menerapkan preset sistem sekolah [{$preset}]...");
        $presetService->applyPreset($preset);

        Setting::updateOrCreate(
            ['key' => 'school_name'],
            ['value' => $schoolName, 'type' => 'string', 'group' => 'general']
        );

        // 5. Inisialisasi Akun Superadmin
        $this->line("4. Membuat akun administrator utama [{$adminEmail}]...");
        $adminUser = User::updateOrCreate(
            ['email' => $adminEmail],
            [
                'name' => $adminName,
                'password' => Hash::make($adminPassword),
                'email_verified_at' => now(),
            ]
        );
        $adminUser->syncRoles(['Superadmin']);

        // 6. Bersihkan Cache
        $this->line('5. Mengoptimasi cache konfigurasi dan view...');
        Artisan::call('optimize:clear', [], $this->output);

        $this->newLine();
        $this->info('🎉 INSTALASI SEKOLAH SELESAI DENGAN SUKSES!');
        $this->table(
            ['Pengaturan', 'Nilai'],
            [
                ['Nama Sekolah', $schoolName],
                ['Preset Sistem', SchoolPresetService::PRESETS[$preset]['name'] ?? $preset],
                ['Email Superadmin', $adminEmail],
                ['Status Database', 'Terkoneksi & Siap Digunakan'],
            ]
        );

        return Command::SUCCESS;
    }
}
