<?php

namespace Database\Seeders;

use App\Models\CourseTopic;
use App\Models\GradeLevel;
use App\Models\LearningCourse;
use App\Models\Student;
use App\Models\StudentTopicProgress;
use App\Models\Subject;
use Illuminate\Database\Seeder;

class SelfPacedCourseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $subjects = Subject::where('is_active', true)->get();
        $gradeLevels = GradeLevel::all();
        $students = Student::where('status', 'aktif')->get();

        if ($subjects->isEmpty() || $students->isEmpty()) {
            return;
        }

        $mathSubject = $subjects->firstWhere('code', 'MAT') ?? $subjects->first();
        $scienceSubject = $subjects->firstWhere('code', 'IPA') ?? $subjects->skip(1)->first() ?? $mathSubject;
        $englishSubject = $subjects->firstWhere('code', 'ENG') ?? $subjects->skip(2)->first() ?? $mathSubject;

        // Kursus 1: Aljabar Mandiri (Homeschooling)
        $course1 = LearningCourse::firstOrCreate(
            ['title' => 'Master Aljabar & Persamaan Linear Mandiri'],
            [
                'subject_id' => $mathSubject->id,
                'grade_level_id' => $gradeLevels->first()?->id,
                'description' => 'Jalur belajar bertahap yang membimbing siswa memahami konsep abstrak aljabar dari fondasi suku sejenis hingga pemecahan masalah soal cerita kontekstual.',
                'target_audience' => 'homeschooling',
                'is_published' => true,
            ]
        );

        $c1Topic1 = CourseTopic::firstOrCreate(
            ['course_id' => $course1->id, 'order' => 1],
            [
                'title' => 'Bab 1: Fondasi Variabel, Koefisien, dan Suku Sejenis',
                'summary' => 'Memahami logika variabel sebagai representasi nilai belum diketahui dan operasi suku aljabar sederhana.',
                'content' => "Selamat datang di modul mandiri Aljabar!\n\n1. Konsep Variabel: Simbol (biasanya huruf x, y, a, b) yang mewakili suatu bilangan yang belum diketahui nilainya.\n2. Koefisien: Bilangan di depan variabel, contoh: pada 4x, angka 4 adalah koefisien.\n3. Suku Sejenis: Suku-suku yang memiliki variabel dan pangkat yang sama persis (misal: 3x dan 5x adalah sejenis, sedangkan 3x dan 3x^2 tidak sejenis).\n\nLatihan Mandiri:\nSederhanakan bentuk berikut: 7x + 3y - 2x + 8y.",
                'video_url' => 'https://www.youtube.com/watch?v=NybHckSEQBI',
                'estimated_minutes' => 40,
                'prerequisite_topic_id' => null,
            ]
        );

        $c1Topic2 = CourseTopic::firstOrCreate(
            ['course_id' => $course1->id, 'order' => 2],
            [
                'title' => 'Bab 2: Persamaan Linear Satu Variabel (PLSV) & Sifat Kesetaraan',
                'summary' => 'Menyelesaikan nilai x dengan prinsip neraca keseimbangan dua ruas.',
                'content' => "Prinsip Utama PLSV:\nApabila ruas kiri ditambah, dikurang, dikali, atau dibagi suatu angka, ruas kanan harus diperlakukan sama persis agar nilai kesetaraan tidak berubah.\n\nContoh Soal:\n3x + 5 = 20\n3x = 20 - 5\n3x = 15\nx = 5.\n\nEksplorasi Mandiri:\nCobalah buat analogi timbangan dengan kelereng di rumah untuk membuktikan mengapa kedua ruas harus selalu seimbang.",
                'video_url' => 'https://www.youtube.com/watch?v=f15zA0PhSek',
                'estimated_minutes' => 50,
                'prerequisite_topic_id' => $c1Topic1->id,
            ]
        );

        $c1Topic3 = CourseTopic::firstOrCreate(
            ['course_id' => $course1->id, 'order' => 3],
            [
                'title' => 'Bab 3: Sistem Persamaan Linear Dua Variabel (SPLDV) Metode Gabungan',
                'summary' => 'Mencari himpunan penyelesaian dua persamaan serentak dengan eliminasi dan substitusi.',
                'content' => "Langkah-langkah Metode Gabungan:\n1. Samakan koefisien salah satu variabel yang ingin dieliminasi dengan mengalikan konstanta yang sesuai.\n2. Jumlahkan atau kurangkan kedua persamaan untuk mengeliminasi variabel tersebut.\n3. Temukan nilai variabel pertama.\n4. Substitusikan nilai variabel yang didapat ke salah satu persamaan awal untuk menemukan nilai variabel kedua.",
                'video_url' => null,
                'estimated_minutes' => 60,
                'prerequisite_topic_id' => $c1Topic2->id,
            ]
        );

        $c1Topic4 = CourseTopic::firstOrCreate(
            ['course_id' => $course1->id, 'order' => 4],
            [
                'title' => 'Bab 4: Pemodelan Soal Cerita & Proyek Anggaran Finansial Sederhana',
                'summary' => 'Menerapkan sistem persamaan aljabar dalam menghitung harga barang dan simulasi belanja kebutuhan rumah tangga.',
                'content' => "Proyek Belajar Mandiri:\nMintalah struk belanja supermarket keluarga dari pekan lalu.\nPilih 2 barang yang berbeda kuantitasnya pada 2 transaksi terpisah. Buatlah sistem persamaan aljabar untuk menghitung harga satuan masing-masing barang sebelum diskon!",
                'video_url' => null,
                'estimated_minutes' => 75,
                'prerequisite_topic_id' => $c1Topic3->id,
            ]
        );

        // Kursus 2: Ekosistem & Lingkungan Nusantara (Semua Siswa)
        $course2 = LearningCourse::firstOrCreate(
            ['title' => 'Eksplorasi Ekosistem & Keanekaragaman Hayati Nusantara'],
            [
                'subject_id' => $scienceSubject->id,
                'grade_level_id' => $gradeLevels->skip(1)->first()?->id ?? $gradeLevels->first()?->id,
                'description' => 'Modul investigasi alam mandiri bagi siswa untuk mengamati interaksi makhluk hidup dan menjaga kelestarian ekologi di lingkungan tempat tinggal.',
                'target_audience' => 'semua',
                'is_published' => true,
            ]
        );

        $c2Topic1 = CourseTopic::firstOrCreate(
            ['course_id' => $course2->id, 'order' => 1],
            [
                'title' => 'Bab 1: Komponen Biotik, Abiotik & Pengamatan Halaman Rumah',
                'summary' => 'Mengidentifikasi interaksi antara faktor hidup dan tak hidup di mikrogreget ekosistem sekitar.',
                'content' => "Petunjuk Kegiatan Observasi:\n1. Siapkan tali rafia 1x1 meter di pekarangan rumah atau pot bunga.\n2. Catat seluruh komponen abiotik (suhu, cahaya matahari, tanah, kelembapan air).\n3. Dokumentasikan serangga, lumut, atau cacing tanah yang kamu temukan di dalam petak tersebut.",
                'video_url' => 'https://www.youtube.com/watch?v=bJEToQ49Yjc',
                'estimated_minutes' => 45,
                'prerequisite_topic_id' => null,
            ]
        );

        $c2Topic2 = CourseTopic::firstOrCreate(
            ['course_id' => $course2->id, 'order' => 2],
            [
                'title' => 'Bab 2: Rantai Makanan & Aliran Energi Ekologi',
                'summary' => 'Menganalisis peran produsen, konsumen tingkat I-III, dan dekomposer.',
                'content' => "Piramida Makanan dan Hukum Termodinamika Aliran Energi:\nHanya sekitar 10% energi yang berhasil ditransfer ke tingkat trofik berikutnya. Sisanya hilang sebagai panas dan metabolisme tubuh.",
                'video_url' => null,
                'estimated_minutes' => 50,
                'prerequisite_topic_id' => $c2Topic1->id,
            ]
        );

        // Seed Progress untuk siswa pertama (misal siswa homeschooling)
        $sampleStudent = $students->first();
        if ($sampleStudent) {
            // Siswa menyelesaikan Bab 1 & Bab 2 dari Course 1
            StudentTopicProgress::updateOrCreate(
                [
                    'student_id' => $sampleStudent->id,
                    'course_topic_id' => $c1Topic1->id,
                ],
                [
                    'status' => 'completed',
                    'completed_at' => now()->subDays(3),
                    'reflection_notes' => 'Konsep variabel sudah cukup jelas setelah mengerjakan 10 soal latihan suku sejenis.',
                ]
            );

            StudentTopicProgress::updateOrCreate(
                [
                    'student_id' => $sampleStudent->id,
                    'course_topic_id' => $c1Topic2->id,
                ],
                [
                    'status' => 'completed',
                    'completed_at' => now()->subDay(),
                    'reflection_notes' => 'Prinsip timbangan sangat membantu saya memahami pergeseran tanda saat pindah ruas.',
                ]
            );

            // Pada Course 2, selesaikan Bab 1
            StudentTopicProgress::updateOrCreate(
                [
                    'student_id' => $sampleStudent->id,
                    'course_topic_id' => $c2Topic1->id,
                ],
                [
                    'status' => 'completed',
                    'completed_at' => now()->subHours(6),
                    'reflection_notes' => 'Saya berhasil menemukan 4 jenis serangga dan mengukur kelembapan tanah di pot bunga.',
                ]
            );
        }
    }
}
