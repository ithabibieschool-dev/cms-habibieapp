<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\SystemBackup;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class AuditLogBackupSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::first() ?? User::create([
            'name' => 'Super Administrator',
            'email' => 'admin@sekolah.sch.id',
            'password' => bcrypt('password'),
        ]);

        $users = User::all();

        // 1. Seed Audit Logs
        $sampleLogs = [
            [
                'action' => 'LOGIN',
                'module' => 'Autentikasi',
                'description' => 'Pengguna Super Administrator berhasil masuk ke sistem.',
                'properties' => ['browser' => 'Chrome 122', 'platform' => 'Windows 11'],
                'ip_address' => '127.0.0.1',
                'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                'created_at' => now()->subHours(8),
            ],
            [
                'action' => 'CREATE',
                'module' => 'Keuangan / SPP',
                'description' => 'Kasir menerima pembayaran SPP Siswa INV-202610-001 senilai Rp 500.000.',
                'properties' => ['invoice_id' => 1, 'amount' => 500000, 'payment_method' => 'tunai', 'student_name' => 'Ahmad Faiz'],
                'ip_address' => '192.168.1.15',
                'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                'created_at' => now()->subHours(6),
            ],
            [
                'action' => 'UPDATE',
                'module' => 'Buku Nilai / Asesmen',
                'description' => 'Guru memperbarui nilai tugas harian kelas X-A mata pelajaran Matematika.',
                'properties' => ['subject' => 'Matematika', 'class' => 'X-A', 'student_count' => 28],
                'ip_address' => '192.168.1.24',
                'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                'created_at' => now()->subHours(5),
            ],
            [
                'action' => 'UPDATE',
                'module' => 'Program Inklusi / IEP',
                'description' => 'Koordinator Inklusi memperbarui target individual siswa IEP-2026-004.',
                'properties' => ['student_id' => 4, 'target_academic' => 'Meningkatkan fokus membaca mandiri 15 menit'],
                'ip_address' => '192.168.1.33',
                'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
                'created_at' => now()->subHours(3),
            ],
            [
                'action' => 'CREATE',
                'module' => 'Portal Orang Tua',
                'description' => 'Wali murid menghubungkan akun dan memverifikasi profil siswa.',
                'properties' => ['parent_email' => 'wali.murid@example.com', 'student_nis' => '202601001'],
                'ip_address' => '114.125.45.10',
                'user_agent' => 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
                'created_at' => now()->subHours(2),
            ],
            [
                'action' => 'BACKUP',
                'module' => 'Sistem',
                'description' => 'Pencadangan snapshot database otomatis berhasil dibuat (backup_db_init.sql).',
                'properties' => ['file_name' => 'backup_db_init.sql', 'tables_count' => 28],
                'ip_address' => '127.0.0.1',
                'user_agent' => 'Artisan Backup Command Engine',
                'created_at' => now()->subHour(),
            ],
        ];

        foreach ($sampleLogs as $log) {
            AuditLog::create([
                'user_id' => $admin->id,
                'action' => $log['action'],
                'module' => $log['module'],
                'description' => $log['description'],
                'properties' => $log['properties'],
                'ip_address' => $log['ip_address'],
                'user_agent' => $log['user_agent'],
                'created_at' => $log['created_at'],
                'updated_at' => $log['created_at'],
            ]);
        }

        // 2. Seed Initial System Backup
        $directory = storage_path('app/backups');
        if (!File::exists($directory)) {
            File::makeDirectory($directory, 0755, true);
        }

        $initFileName = 'backup_db_initial_seed.sql';
        $initFilePath = "{$directory}/{$initFileName}";
        $dummyContent = "-- Sistem Manajemen Sekolah Initial Seed Backup\n-- Waktu: " . now()->toDateTimeString() . "\nSELECT 1;\n";
        File::put($initFilePath, $dummyContent);

        SystemBackup::firstOrCreate(
            ['file_name' => $initFileName],
            [
                'file_path' => $initFilePath,
                'file_size' => strlen($dummyContent),
                'status' => 'selesai',
                'notes' => 'Cadangan database awal inisialisasi instalasi sistem.',
                'created_by' => $admin->id,
            ]
        );
    }
}
