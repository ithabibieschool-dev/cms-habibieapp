<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\LearningMaterial;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Database\Seeder;

class LearningMaterialSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $adminUser = User::first();
        $academicYear = AcademicYear::where('is_active', true)->first();
        $subjects = Subject::where('is_active', true)->get();
        $gradeLevels = GradeLevel::all();

        if ($subjects->isEmpty() || !$adminUser) {
            return;
        }

        $sampleMaterials = [
            [
                'title' => 'Modul 01: Fondasi Aljabar & Persamaan Linear Satu Variabel',
                'description' => 'Materi pembahasan dasar konsep variabel, konstanta, dan penyelesaian aljabar dengan metode substitusi dan eliminasi.',
                'type' => 'artikel',
                'content' => "### Pendahuluan Aljabar\n\nAljabar adalah cabang matematika yang mempelajari struktur, hubungan, dan kuantitas. Untuk mempelajari aljabar, kita menggunakan simbol (biasanya huruf seperti x atau y) untuk mewakili bilangan yang belum diketahui nilainya.\n\n#### 1. Konsep Variabel & Koefisien\n- Variabel: lambang pengganti suatu bilangan yang belum diketahui nilainya secara pasti (contoh: x, y, a, b).\n- Koefisien: bilangan pada bentuk aljabar yang memuat variabel (contoh: pada 3x, maka 3 adalah koefisien).\n- Konstanta: suku dari suatu bentuk aljabar yang berupa bilangan dan tidak memuat variabel.\n\n#### 2. Latihan Soal Mandiri\nSelesaikan persamaan berikut:\n2x + 8 = 20\n2x = 20 - 8\n2x = 12\nx = 6",
                'external_url' => null,
                'order' => 1,
            ],
            [
                'title' => 'Video Pembelajaran: Photosynthesis and Plant Cell Metabolism',
                'description' => 'Video animasi interaktif penjelasan proses fotosintesis tumbuhan, reaksi terang, dan siklus Calvin dalam sel kloroplas.',
                'type' => 'video',
                'content' => null,
                'external_url' => 'https://www.youtube.com/watch?v=sQK3Yr4Sc_k',
                'order' => 2,
            ],
            [
                'title' => 'Panduan & Ringkasan Tata Bahasa Inggris: Mastering Present Perfect Tense',
                'description' => 'Dokumen ringkasan rumus grammar, contoh penggunaan dalam percakapan sehari-hari, dan daftar irregular verbs populer.',
                'type' => 'dokumen',
                'content' => null,
                'external_url' => null,
                'order' => 3,
            ],
            [
                'title' => 'Referensi Web Resmi: Portal Rumah Belajar & Sumber Digital Kemdikbud',
                'description' => 'Akses laboratorium maya, peta budaya, dan bank soal digital terstandarisasi untuk referensi pembelajaran mandiri.',
                'type' => 'tautan',
                'content' => null,
                'external_url' => 'https://sumberbelajar.belajar.kemdikbud.go.id/',
                'order' => 4,
            ],
            [
                'title' => 'Modul Sejarah Nusantara: Jalur Rempah & Peradaban Maritim Indonesia',
                'description' => 'Kajian sejarah jalur perdagangan rempah-rempah kuno nusantara yang menghubungkan timur dan barat serta dampaknya bagi kebudayaan bangsa.',
                'type' => 'artikel',
                'content' => "### Jalur Rempah Nusantara\n\nJalur Rempah adalah rute perdagangan maritim kuno yang melintasi kepulauan Indonesia menuju berbagai penjuru dunia, membawa cengkih, pala, dan lada yang bernilai tinggi.\n\nPeradaban bahari bangsa Indonesia telah berkembang pesat berabad-abad sebelum kedatangan bangsa Eropa.",
                'external_url' => null,
                'order' => 5,
            ],
        ];

        foreach ($sampleMaterials as $index => $mat) {
            $subject = $subjects[$index % $subjects->count()];
            $grade = $gradeLevels[$index % $gradeLevels->count()] ?? null;

            LearningMaterial::create([
                'subject_id' => $subject->id,
                'grade_level_id' => $grade?->id,
                'uploaded_by' => $adminUser->id,
                'academic_year_id' => $academicYear?->id,
                'title' => $mat['title'],
                'description' => $mat['description'],
                'type' => $mat['type'],
                'content' => $mat['content'],
                'external_url' => $mat['external_url'],
                'file_name' => $mat['type'] === 'dokumen' ? 'Panduan_Present_Perfect_Tense.pdf' : null,
                'file_type' => $mat['type'] === 'dokumen' ? 'pdf' : null,
                'file_size' => $mat['type'] === 'dokumen' ? 2450000 : null,
                'order' => $mat['order'],
                'is_published' => true,
            ]);
        }
    }
}
