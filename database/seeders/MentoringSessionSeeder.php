<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\MentoringSession;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;

class MentoringSessionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $academicYear = AcademicYear::where('is_active', true)->first();
        $mentor = User::first();
        $students = Student::where('status', 'aktif')->get();

        if ($students->isEmpty() || !$mentor) {
            return;
        }

        $student1 = $students->firstWhere('learning_type', 'homeschooling') ?? $students->first();
        $student2 = $students->where('learning_type', 'homeschooling')->skip(1)->first() ?? $students->skip(1)->first() ?? $student1;

        // 1. Sesi Lampau Selesai
        MentoringSession::updateOrCreate(
            [
                'student_id' => $student1->id,
                'title' => 'Review Evaluasi Capaian IEP Triwulan 1 & Validasi Proyek Mandiri',
            ],
            [
                'mentor_id' => $mentor->id,
                'academic_year_id' => $academicYear?->id,
                'session_date' => now()->subDays(2)->format('Y-m-d'),
                'start_time' => '09:00',
                'end_time' => '10:00',
                'session_type' => 'daring',
                'meeting_link' => 'https://meet.google.com/abc-defg-hij',
                'status' => 'selesai',
                'student_notes' => 'Ingin mengkonsultasikan perkembangan jurnal hidroponik dan rencana proyek komik siklus air.',
                'mentor_notes' => "Siswa menunjukkan pemahaman konsep biologi dan sains terapan yang sangat baik. Kemandirian dan kedisiplinan belajar di rumah meningkat pesat. Orang tua memberikan dukungan fasilitas yang sangat memadai.",
                'action_items' => "1. Siswa menyelesaikan pembuatan sketsa panel komik air sebelum akhir bulan.\n2. Jadwalkan evaluasi formatif matematika aljabar pada pertemuan berikutnya.",
            ]
        );

        // 2. Sesi Daring Mendatang
        MentoringSession::updateOrCreate(
            [
                'student_id' => $student2->id,
                'title' => 'Konsultasi Logika Percabangan Game Scratch & Perencanaan Belajar Mandiri',
            ],
            [
                'mentor_id' => $mentor->id,
                'academic_year_id' => $academicYear?->id,
                'session_date' => now()->addDays(3)->format('Y-m-d'),
                'start_time' => '13:30',
                'end_time' => '14:30',
                'session_type' => 'daring',
                'meeting_link' => 'https://meet.google.com/xyz-uvwx-rst',
                'status' => 'dijadwalkan',
                'student_notes' => 'Bagaimana cara menambahkan sistem timer hitung mundur dan leaderboard sederhana di Scratch?',
                'mentor_notes' => null,
                'action_items' => null,
            ]
        );

        // 3. Sesi Luring Tatap Muka
        MentoringSession::updateOrCreate(
            [
                'student_id' => $student1->id,
                'title' => 'Coaching Tatap Muka: Latihan Public Speaking & Presentasi Portofolio Karya',
            ],
            [
                'mentor_id' => $mentor->id,
                'academic_year_id' => $academicYear?->id,
                'session_date' => now()->addDays(7)->format('Y-m-d'),
                'start_time' => '10:00',
                'end_time' => '11:30',
                'session_type' => 'luring',
                'location' => 'Ruang Diskusi Kreatif - Sentra Homeschooling Lt. 2',
                'status' => 'dijadwalkan',
                'student_notes' => 'Mempersiapkan alat peraga plastik biodegradable untuk dipresentasikan langsung.',
                'mentor_notes' => null,
                'action_items' => null,
            ]
        );
    }
}
