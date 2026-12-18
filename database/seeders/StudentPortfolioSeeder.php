<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\IepGoal;
use App\Models\Student;
use App\Models\StudentPortfolio;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Database\Seeder;

class StudentPortfolioSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $academicYear = AcademicYear::where('is_active', true)->first();
        $reviewer = User::first();
        $subjects = Subject::where('is_active', true)->get();
        $students = Student::where('status', 'aktif')->get();

        if ($students->isEmpty() || !$reviewer) {
            return;
        }

        $scienceSubject = $subjects->firstWhere('code', 'IPA') ?? $subjects->first();
        $artSubject = $subjects->firstWhere('code', 'SBK') ?? $subjects->skip(1)->first() ?? $scienceSubject;

        $student1 = $students->firstWhere('learning_type', 'homeschooling') ?? $students->first();
        $student2 = $students->where('learning_type', 'homeschooling')->skip(1)->first() ?? $students->skip(1)->first() ?? $student1;

        $firstIepGoal = IepGoal::first();

        // 1. Proyek Sains Biodegradable
        StudentPortfolio::updateOrCreate(
            ['title' => 'Eksperimen Pembuatan Plastik Biodegradable Ramah Lingkungan dari Pati Singkong'],
            [
                'student_id' => $student1->id,
                'academic_year_id' => $academicYear?->id,
                'subject_id' => $scienceSubject?->id,
                'iep_goal_id' => null,
                'category' => 'proyek_sains',
                'activity_date' => now()->subDays(12)->format('Y-m-d'),
                'description' => "Langkah Pengerjaan:\n1. Mencampurkan 10 gram tepung tapioka, 60 ml air suling, 5 ml gliserol, dan 5 ml cuka dapur.\n2. Memanaskan larutan di atas kompor dengan api kecil sambil diaduk konstan hingga mengental bening.\n3. Menuangkan ke atas loyang datar berlapis aluminium foil dan mengeringkannya di bawah sinar matahari selama 2 hari.\n4. Menguji ketahanan tarik dan daya urai di dalam pot tanah.",
                'reflection' => "Saya belajar bahwa gliserol bertindak sebagai pemlastis yang membuat molekul pati tidak mudah retak. Tantangannya adalah mengatur suhu kompor agar adonan tidak gosong di awal proses.",
                'media_type' => 'video',
                'media_url' => 'https://www.youtube.com/watch?v=bJEToQ49Yjc',
                'status' => 'tervalidasi',
                'reviewed_by' => $reviewer->id,
                'reviewed_at' => now()->subDays(10),
                'teacher_feedback' => 'Inisiatif riset mandiri yang luar biasa! Hipotesis dan dokumentasi pengujian daya lentur sangat sistematis untuk tingkat usia siswa.',
                'is_featured' => true,
            ]
        );

        // 2. Proyek Hidroponik (Terhubung dengan IEP Goal)
        StudentPortfolio::updateOrCreate(
            ['title' => 'Jurnal Perawatan Instalasi Hidroponik Selada & Pengukuran Nutrisi Harian'],
            [
                'student_id' => $student1->id,
                'academic_year_id' => $academicYear?->id,
                'subject_id' => $scienceSubject?->id,
                'iep_goal_id' => $firstIepGoal?->id,
                'category' => 'keterampilan_hidup',
                'activity_date' => now()->subDays(6)->format('Y-m-d'),
                'description' => "Dokumentasi pemantauan harian sistem hidroponik rakit apung di pekarangan rumah:\n- Mengukur TDS nutrisi AB Mix pada rentang 560-600 ppm.\n- Menjaga suhu air tandon antara 24-27 derajat celcius.\n- Melakukan penyemprotan hama alami menggunakan air rebusan daun tembakau dan bawang putih.",
                'reflection' => "Merawat tanaman setiap pagi melatih kedisiplinan dan rasa tanggung jawab saya terhadap makhluk hidup di sekitar.",
                'media_type' => 'tautan_eksternal',
                'media_url' => 'https://drive.google.com',
                'status' => 'tervalidasi',
                'reviewed_by' => $reviewer->id,
                'reviewed_at' => now()->subDays(4),
                'teacher_feedback' => 'Konsistensi pencatatan log harian sangat rapi. Portofolio ini memenuhi indikator sasaran target IEP keterampilan hidup mandiri.',
                'is_featured' => true,
            ]
        );

        // 3. Karya Coding / Scratch
        StudentPortfolio::updateOrCreate(
            ['title' => 'Game Edukasi Interaktif "Petualangan Daur Air" dengan Scratch'],
            [
                'student_id' => $student2->id,
                'academic_year_id' => $academicYear?->id,
                'subject_id' => null,
                'iep_goal_id' => null,
                'category' => 'teknologi_coding',
                'activity_date' => now()->subDays(3)->format('Y-m-d'),
                'description' => "Merancang algoritma game edukasi di platform Scratch di mana karakter awan harus mengumpulkan tetesan uap air untuk memicu hujan kondensasi.\nDilengkapi skor, suara efek, dan kuis mini di akhir game.",
                'reflection' => "Saya belajar menggunakan blok logika 'broadcast message' dan variabel penampung skor.",
                'media_type' => 'tautan_eksternal',
                'media_url' => 'https://scratch.mit.edu',
                'status' => 'tervalidasi',
                'reviewed_by' => $reviewer->id,
                'reviewed_at' => now()->subDay(),
                'teacher_feedback' => 'Konsep gamifikasi sains yang kreatif. Logika pemrograman dan respons kontrol karakter berjalan sangat mulus.',
                'is_featured' => false,
            ]
        );

        // 4. Sketsa Seni Flora
        StudentPortfolio::updateOrCreate(
            ['title' => 'Eksplorasi Sketsa Flora Endemik Nusantara dengan Teknik Arsir Pensil 4B'],
            [
                'student_id' => $student2->id,
                'academic_year_id' => $academicYear?->id,
                'subject_id' => $artSubject?->id,
                'iep_goal_id' => null,
                'category' => 'karya_seni',
                'activity_date' => now()->subDay()->format('Y-m-d'),
                'description' => 'Menggambar anatomi daun kantong semar dan bunga raflesia dengan gradasi arsir gelap-terang di buku gambar A3.',
                'reflection' => 'Saya merasa rileks saat mengarsir urat-urat daun secara mendetail.',
                'media_type' => 'gambar',
                'status' => 'diserahkan',
                'reviewed_by' => null,
                'reviewed_at' => null,
                'teacher_feedback' => null,
                'is_featured' => false,
            ]
        );
    }
}
