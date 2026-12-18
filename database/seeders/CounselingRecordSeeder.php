<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\CounselingRecord;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;

class CounselingRecordSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $activeYear = AcademicYear::where('is_active', true)->first();
        $adminUser = User::first();
        $students = Student::where('status', 'aktif')->take(10)->get();

        if ($students->isEmpty() || !$adminUser) {
            return;
        }

        $records = [
            [
                'type' => 'pelanggaran',
                'category' => 'Kedisiplinan Waktu',
                'title' => 'Terlambat Masuk Jam Pertama (> 15 Menit)',
                'description' => 'Siswa tiba di sekolah pukul 07.25 tanpa surat keterangan izin terlambat dari orang tua.',
                'points' => 5,
                'action_taken' => 'Teguran lisan ramah, pembacaan komitmen kedisiplinan, dan piket kebersihan perpustakaan 15 menit.',
                'follow_up_notes' => 'Jika berulang 3 kali dalam sebulan, akan dilakukan komunikasi langsung dengan orang tua.',
                'status' => 'selesai',
                'is_confidential' => false,
                'days_ago' => 5,
            ],
            [
                'type' => 'prestasi',
                'category' => 'Prestasi Sains & Numerasi',
                'title' => 'Juara 1 Olimpiade Sains & Matematika Tingkat Kota',
                'description' => 'Mewakili sekolah dalam kompetisi olimpiade sains terpadu dan berhasil meraih medali emas.',
                'points' => 25,
                'action_taken' => 'Pemberian sertifikat apresiasi di upacara bendera dan piagam penghargaan sekolah.',
                'follow_up_notes' => 'Diusulkan untuk mewakili tingkat provinsi bulan depan.',
                'status' => 'selesai',
                'is_confidential' => false,
                'days_ago' => 12,
            ],
            [
                'type' => 'konseling',
                'category' => 'Konseling Pengembangan Diri & Akademik',
                'title' => 'Sesi Konseling Minat Bakat & Pengelolaan Waktu',
                'description' => 'Siswa berkonsultasi mengenai strategi membagi waktu antara jadwal tugas mandiri dan ekstrakurikuler.',
                'points' => 0,
                'action_taken' => 'Penyusunan jadwal harian personal dan pemetaan prioritas tugas sekolah.',
                'follow_up_notes' => 'Review perkembangan efektivitas jadwal 2 pekan mendatang.',
                'status' => 'dalam_proses',
                'is_confidential' => true,
                'days_ago' => 3,
            ],
            [
                'type' => 'pelanggaran',
                'category' => 'Tata Tertib Seragam',
                'title' => 'Atribut Seragam Tidak Lengkap',
                'description' => 'Tidak mengenakan dasi dan kaos kaki sesuai ketentuan seragam hari Senin.',
                'points' => 5,
                'action_taken' => 'Pencatatan buku ketertiban dan peminjaman atribut sementara di ruang piket.',
                'follow_up_notes' => 'Mengingatkan kembali aturan kerapian pada apel pagi.',
                'status' => 'selesai',
                'is_confidential' => false,
                'days_ago' => 8,
            ],
            [
                'type' => 'prestasi',
                'category' => 'Pengembangan Karakter & Religi',
                'title' => 'Hafalan Juz 30 Al-Qur\'an Mutqin',
                'description' => 'Menuntaskan uji tasmi\' hafalan Al-Qur\'an Juz 30 dengan predikat Mumtaz.',
                'points' => 20,
                'action_taken' => 'Pemberian syahadah tahfidz dari koordinator keagamaan sekolah.',
                'follow_up_notes' => 'Melanjutkan ke juz berikutnya dengan pendampingan guru halaqah.',
                'status' => 'selesai',
                'is_confidential' => false,
                'days_ago' => 15,
            ],
            [
                'type' => 'konseling',
                'category' => 'Konseling Hubungan Sosial',
                'title' => 'Bimbingan Mediasi Komunikasi Teman Sebaya',
                'description' => 'Pendampingan resolusi konflik kecil kesalahpahaman kerja kelompok di kelas.',
                'points' => 0,
                'action_taken' => 'Sesi mediasi bersama wali kelas dan konselor BK untuk saling memaafkan dan menyepakati aturan kelompok.',
                'follow_up_notes' => 'Kedua pihak telah saling memahami dan kembali berkolaborasi dengan baik.',
                'status' => 'selesai',
                'is_confidential' => true,
                'days_ago' => 10,
            ],
        ];

        foreach ($records as $index => $record) {
            $student = $students[$index % $students->count()];

            CounselingRecord::create([
                'student_id' => $student->id,
                'academic_year_id' => $activeYear?->id,
                'reporter_id' => $adminUser->id,
                'type' => $record['type'],
                'category' => $record['category'],
                'title' => $record['title'],
                'description' => $record['description'],
                'points' => $record['points'],
                'action_taken' => $record['action_taken'],
                'follow_up_notes' => $record['follow_up_notes'],
                'status' => $record['status'],
                'is_confidential' => $record['is_confidential'],
                'incident_date' => now()->subDays($record['days_ago'])->toDateString(),
            ]);
        }
    }
}
