<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleService
{
    /**
     * Deskripsi fungsi bawaan masing-masing peran.
     */
    protected array $roleDescriptions = [
        'Superadmin' => 'Akses penuh dan tidak terbatas ke seluruh modul sistem, pengaturan, audit, dan cadangan data.',
        'Admin' => 'Mengelola master data akademik, kesiswaan, kepegawaian, tarif tagihan & pencatatan keuangan umum.',
        'Guru' => 'Mengisi presensi mengajar, buku nilai & rapor, mengelola LMS materi & tugas, serta mentoring siswa.',
        'Karyawan' => 'Staf operasional dan tata usaha pendukung dengan akses presensi kehadiran mandiri & modul penunjang.',
        'Siswa' => 'Portal siswa mandiri untuk mengakses materi LMS, mengumpulkan tugas, serta melihat jadwal & nilai pribadi.',
        'Orang Tua' => 'Portal wali murid untuk memantau absensi, perkembangan belajar, rapor, dan status tagihan SPP anak.',
        'Leader' => 'Club Owner & Chief Executive (Pembina/Direktur/Kepsek) dengan akses helikopter view lintas kampus & persetujuan strategis.',
        'Divisi IT' => 'System Architect & Infrastructure yang mengelola master data, matriks RBAC, backup, audit trail, dan integrasi sistem.',
        'Tata Kelola Keuangan' => 'Chief Financial Officer & Club Accountant untuk akuntansi 3 kantong, penagihan, rekonsiliasi, payroll & bagi hasil mitra.',
        'Tata Kelola Non-Keuangan' => 'Director of Operations, Legal & HR untuk HRIS, legalitas/akreditasi, aset fasilitas & CRM pipeline siswa baru.',
        'Wakil Kepala Sekolah' => 'Head of Coaching & Youth Development yang mengoordinasikan tim guru, beban ajar & tinjauan HS Planning.',
        'Guru Wali Kelas' => 'Homeroom Mentor yang menyelaraskan HS Planning–Action–Evaluasi & komunikasi utama dengan orang tua.',
        'Guru Mata Pelajaran' => 'Subject Specialist Coach yang mengampu materi bidang studi, silabus, tugas, dan penilaian konsep.',
        'Guru Support' => 'Shadow / Learning Support Specialist untuk pendampingan kebutuhan belajar individual & observasi harian.',
        'Mitra Les' => 'External / Specialist Partner untuk kelas ekstrakurikuler, olahraga, seni, dan bimbingan spesifik.',
    ];

    /**
     * Mengambil daftar seluruh peran beserta jumlah pengguna dan izin aktifnya.
     */
    public function getRolesData(): array
    {
        $roles = Role::withCount('users')
            ->with('permissions')
            ->orderBy('id')
            ->get();

        return $roles->map(function (Role $role) {
            return [
                'id' => $role->id,
                'name' => $role->name,
                'users_count' => $role->users_count,
                'description' => $this->roleDescriptions[$role->name] ?? 'Peran sistem.',
                'permissions' => $role->permissions->pluck('name')->values()->toArray(),
            ];
        })->toArray();
    }

    /**
     * Mengambil taksonomi seluruh izin terkelompok rapi per modul dengan deskripsi ramah.
     */
    public function getGroupedPermissions(): array
    {
        return [
            [
                'module_key' => 'academic',
                'module_name' => 'Akademik & SDM',
                'icon' => 'academic',
                'permissions' => [
                    [
                        'name' => 'academic.manage',
                        'label' => 'Kelola Master Akademik',
                        'description' => 'Mengelola tahun ajaran, semester, tingkat kelas, rombel, dan mata pelajaran.',
                    ],
                    [
                        'name' => 'staff.view',
                        'label' => 'Lihat Direktori SDM',
                        'description' => 'Melihat daftar profil guru dan staf karyawan.',
                    ],
                    [
                        'name' => 'staff.manage',
                        'label' => 'Kelola Kepegawaian',
                        'description' => 'Menambah, mengedit, dan mengelola berkas data guru & staf karyawan.',
                    ],
                    [
                        'name' => 'staff.attendance',
                        'label' => 'Presensi Kehadiran SDM',
                        'description' => 'Mencatat dan memantau absensi kehadiran guru dan staf sekolah.',
                    ],
                ],
            ],
            [
                'module_key' => 'students',
                'module_name' => 'Kesiswaan & Penilaian (SIS)',
                'icon' => 'user-group',
                'permissions' => [
                    [
                        'name' => 'students.view',
                        'label' => 'Lihat Direktori Siswa',
                        'description' => 'Melihat data siswa, nomor induk (NIS/NISN), dan profil siswa.',
                    ],
                    [
                        'name' => 'students.manage',
                        'label' => 'Kelola Data Siswa',
                        'description' => 'Registrasi siswa baru (PPDB), penetapan kelas, dan pembaruan data biodata.',
                    ],
                    [
                        'name' => 'attendance.manage',
                        'label' => 'Kelola Presensi Siswa',
                        'description' => 'Mengisi dan merekap absensi harian maupun per sesi jam pelajaran siswa.',
                    ],
                    [
                        'name' => 'grades.manage',
                        'label' => 'Buku Nilai Siswa',
                        'description' => 'Menginput nilai tugas, ulangan formatif, sumatif, dan bobot penilaian.',
                    ],
                    [
                        'name' => 'report_cards.generate',
                        'label' => 'Rilis & Cetak Rapor',
                        'description' => 'Menghitung kalkulasi akhir nilai rapor dan mencetak rapor digital PDF.',
                    ],
                    [
                        'name' => 'counseling.manage',
                        'label' => 'Bimbingan Konseling & Kedisiplinan',
                        'description' => 'Mencatat poin pelanggaran tata tertib, apresiasi prestasi, dan konseling siswa.',
                    ],
                ],
            ],
            [
                'module_key' => 'lms',
                'module_name' => 'Pembelajaran Fleksibel (LMS)',
                'icon' => 'book-open',
                'permissions' => [
                    [
                        'name' => 'lms.materials.view',
                        'label' => 'Lihat Materi Ajar',
                        'description' => 'Mengakses dan membaca materi belajar, dokumen PDF, dan video.',
                    ],
                    [
                        'name' => 'lms.materials.manage',
                        'label' => 'Kelola Materi Pembelajaran',
                        'description' => 'Mengunggah, memperbarui, dan mengarsipkan materi modul kurikulum.',
                    ],
                    [
                        'name' => 'lms.assignments.manage',
                        'label' => 'Kelola Tugas & Proyek',
                        'description' => 'Membuat instruksi tugas, batas pengumpulan, dan kriteria penilaian.',
                    ],
                    [
                        'name' => 'lms.assignments.grade',
                        'label' => 'Koreksi & Nilai Tugas',
                        'description' => 'Memeriksa berkas jawaban tugas siswa dan memberikan umpan balik koreksi.',
                    ],
                    [
                        'name' => 'lms.self_paced.manage',
                        'label' => 'Jalur Belajar Mandiri',
                        'description' => 'Mengatur alur kurikulum mandiri dengan prasyarat bab kelulusan bertahap.',
                    ],
                    [
                        'name' => 'lms.iep.manage',
                        'label' => 'Program IEP Homeschooling',
                        'description' => 'Menyusun target pendidikan individual dan evaluasi berkala siswa.',
                    ],
                    [
                        'name' => 'lms.portfolio.manage',
                        'label' => 'Kelola Portofolio Siswa',
                        'description' => 'Mendokumentasikan karya, kreasi, dan capaian portofolio belajar siswa.',
                    ],
                    [
                        'name' => 'lms.mentoring.manage',
                        'label' => 'Konsultasi & Mentoring 1-on-1',
                        'description' => 'Menjadwalkan dan mencatat notulensi sesi bimbingan khusus guru pembimbing.',
                    ],
                ],
            ],
            [
                'module_key' => 'finance',
                'module_name' => 'Keuangan & Pembayaran SPP',
                'icon' => 'banknotes',
                'permissions' => [
                    [
                        'name' => 'fees.manage',
                        'label' => 'Kelola Tarif Tagihan',
                        'description' => 'Menentukan komponen biaya sekolah, SPP bulanan, uang ujian, dan modul.',
                    ],
                    [
                        'name' => 'payments.view',
                        'label' => 'Lihat Status Pembayaran',
                        'description' => 'Melihat ringkasan transaksi, tunggakan, dan kwitansi pembayaran siswa.',
                    ],
                    [
                        'name' => 'payments.record',
                        'label' => 'Catat Penerimaan Pembayaran',
                        'description' => 'Menerima setoran uang tunai/transfer dan menerbitkan bukti bayar sah.',
                    ],
                ],
            ],
            [
                'module_key' => 'portals',
                'module_name' => 'Portal Khusus Siswa & Wali Murid',
                'icon' => 'home',
                'permissions' => [
                    [
                        'name' => 'parent_portal.access',
                        'label' => 'Akses Portal Wali Murid',
                        'description' => 'Akses dasbor terpadu khusus orang tua untuk memantau anak asuhnya.',
                    ],
                    [
                        'name' => 'student_portal.access',
                        'label' => 'Akses Portal Belajar Siswa',
                        'description' => 'Akses beranda mandiri khusus siswa untuk belajar dan mengunggah tugas.',
                    ],
                ],
            ],
            [
                'module_key' => 'system',
                'module_name' => 'Sistem & Konfigurasi Administrasi',
                'icon' => 'cog-6-tooth',
                'permissions' => [
                    [
                        'name' => 'users.manage',
                        'label' => 'Manajemen Pengguna',
                        'description' => 'Membuat akun pengguna baru, mereset password, dan mengaktifkan akun.',
                    ],
                    [
                        'name' => 'roles.manage',
                        'label' => 'Manajemen Peran & Hak Akses',
                        'description' => 'Mengatur dan menyinkronkan matriks perizinan bagi seluruh peran.',
                    ],
                    [
                        'name' => 'settings.manage',
                        'label' => 'Pengaturan CMS Aplikasi',
                        'description' => 'Mengubah nama instansi, jam toleransi absensi, dan toggle modul fitur.',
                    ],
                    [
                        'name' => 'audit_logs.view',
                        'label' => 'Lihat Log Aktivitas Sistem',
                        'description' => 'Memeriksa rekam jejak log audit forensik atas seluruh aktivitas pengguna.',
                    ],
                    [
                        'name' => 'backups.manage',
                        'label' => 'Kelola Cadangan Data',
                        'description' => 'Membuat cadangan database manual dan mengunduh berkas cadangan data.',
                    ],
                ],
            ],
            [
                'module_key' => 'hs_layers',
                'module_name' => 'Arsitektur 4 Lapisan & Mitra (HS Manajemen)',
                'icon' => 'shield',
                'permissions' => [
                    [
                        'name' => 'leader.dashboard',
                        'label' => 'Dasbor Eksekutif Leader',
                        'description' => 'Akses helikopter view lintas kampus, 3 kantong kas, dan indikator mutu lembaga.',
                    ],
                    [
                        'name' => 'approvals.manage',
                        'label' => 'Persetujuan Strategis',
                        'description' => 'Menyetujui pengajuan anggaran besar, kebijakan baru, dan keputusan strategis.',
                    ],
                    [
                        'name' => 'it.manage',
                        'label' => 'Telemetri & Infrastruktur IT',
                        'description' => 'Mengelola integrasi modul, template CMS, dan kesehatan infrastruktur sistem.',
                    ],
                    [
                        'name' => 'governance.finance',
                        'label' => 'Tata Kelola Keuangan (ISAK 35)',
                        'description' => 'Mengelola pembukuan 3 kantong dana, bagi hasil mitra, dan pelaporan keuangan.',
                    ],
                    [
                        'name' => 'governance.operations',
                        'label' => 'Tata Kelola Non-Keuangan & HR',
                        'description' => 'Mengelola HRIS, legalitas/akreditasi, aset kampus, dan operasional CRM.',
                    ],
                    [
                        'name' => 'academic.coaching',
                        'label' => 'Orkestrasi Kurikulum & Coaching',
                        'description' => 'Meninjau HS Planning, membagi beban ajar guru, dan mengevaluasi metode belajar.',
                    ],
                    [
                        'name' => 'support.manage',
                        'label' => 'Manajemen Pendampingan Khusus',
                        'description' => 'Mengelola penugasan dan program pendampingan belajar individual siswa.',
                    ],
                    [
                        'name' => 'support.observe',
                        'label' => 'Catatan Observasi Support',
                        'description' => 'Mencatat observasi perilaku dan kemajuan harian siswa pendampingan.',
                    ],
                    [
                        'name' => 'partner.portal',
                        'label' => 'Akses Portal Mitra Les',
                        'description' => 'Akses terbatas bagi pengajar mitra eksternal/ekstrakurikuler.',
                    ],
                    [
                        'name' => 'partner.attendance',
                        'label' => 'Presensi & Progres Mitra Les',
                        'description' => 'Menginput presensi latihan dan catatan progres keterampilan siswa binaan mitra.',
                    ],
                ],
            ],
        ];
    }

    /**
     * Memperbarui daftar izin untuk peran tertentu.
     *
     * @param Role $role
     * @param array<string> $permissionNames
     * @return void
     * @throws ValidationException
     */
    public function syncRolePermissions(Role $role, array $permissionNames): void
    {
        // Proteksi: Peran Superadmin selalu memegang otoritas penuh
        if ($role->name === 'Superadmin') {
            throw ValidationException::withMessages([
                'role' => 'Izin untuk peran Superadmin dikunci dan tidak dapat diubah karena merupakan pengendali utama sistem.',
            ]);
        }

        // Ambil izin yang valid dari database
        $validPermissions = Permission::whereIn('name', $permissionNames)
            ->pluck('name')
            ->toArray();

        // Catat izin lama untuk kebutuhan audit log
        $oldPermissions = $role->permissions->pluck('name')->toArray();

        // Sinkronisasi izin Spatie
        $role->syncPermissions($validPermissions);

        // Reset cache Spatie permission
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Catat ke AuditLog
        AuditLog::record(
            action: 'UPDATE',
            module: 'Manajemen Peran',
            description: "Memperbarui hak akses peran '{$role->name}' (" . count($validPermissions) . ' izin aktif)',
            properties: [
                'role_id' => $role->id,
                'role_name' => $role->name,
                'added_count' => count(array_diff($validPermissions, $oldPermissions)),
                'removed_count' => count(array_diff($oldPermissions, $validPermissions)),
                'total_active' => count($validPermissions),
            ]
        );
    }
}
