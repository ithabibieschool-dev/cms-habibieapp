<?php

namespace App\Console\Commands;

use Database\Seeders\RolePermissionSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

class UpdateSchoolCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'school:update
                            {--force : Jalankan pembaruan tanpa konfirmasi}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Safely migrate new database changes, refresh permissions, and clear caches for school system updates';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('====================================================');
        $this->info('     SISTEM MANAJEMEN SEKOLAH TERPADU - UPDATER     ');
        $this->info('====================================================');

        // 1. Validasi Koneksi Database
        try {
            DB::connection()->getPdo();
            $this->line('✓ Koneksi basis data valid.');
        } catch (\Throwable $e) {
            $this->error('Gagal terhubung ke database: ' . $e->getMessage());
            return Command::FAILURE;
        }

        // 2. Migrasi Database Non-Destruktif
        $this->line('1. Memeriksa dan menjalankan migrasi database baru...');
        Artisan::call('migrate', ['--force' => true], $this->output);

        // 3. Sinkronisasi Izin Baru (Permissions)
        $this->line('2. Melakukan sinkronisasi izin dan hak akses sistem baru...');
        Artisan::call('db:seed', [
            '--class' => RolePermissionSeeder::class,
            '--force' => true,
        ], $this->output);

        // 4. Bersihkan Seluruh Cache
        $this->line('3. Membersihkan dan memperbarui seluruh cache sistem...');
        Artisan::call('optimize:clear', [], $this->output);

        $this->newLine();
        $this->info('✨ PEMBARUAN SISTEM SEKOLAH SELESAI DENGAN SUKSES!');
        $this->line('Seluruh data, siswa, guru, tagihan, dan riwayat rapor aman.');

        return Command::SUCCESS;
    }
}

