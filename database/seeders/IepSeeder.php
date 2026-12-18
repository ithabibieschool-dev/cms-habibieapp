<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\IndividualizedEducationPlan;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Database\Seeder;

class IepSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $academicYear = AcademicYear::where('is_active', true)->first();
        $semester = Semester::where('is_active', true)->first();
        $mentor = User::first();
        $subjects = Subject::where('is_active', true)->get();

        // Cari siswa homeschooling atau ambil beberapa siswa
        $homeschoolingStudents = Student::where('learning_type', 'homeschooling')->get();
        if ($homeschoolingStudents->isEmpty()) {
            $homeschoolingStudents = Student::take(3)->get();
        }

        if ($homeschoolingStudents->isEmpty() || !$mentor) {
            return;
        }

        $mathSubject = $subjects->firstWhere('code', 'MAT') ?? $subjects->first();
        $scienceSubject = $subjects->firstWhere('code', 'IPA') ?? $subjects->skip(1)->first() ?? $mathSubject;

        // IEP Siswa 1
        $student1 = $homeschoolingStudents->first();
        $iep1 = IndividualizedEducationPlan::updateOrCreate(
            ['student_id' => $student1->id],
            [
                'academic_year_id' => $academicYear?->id,
                'semester_id' => $semester?->id,
                'mentor_id' => $mentor->id,
                'learning_style' => 'kinestetik',
                'curriculum_focus' => 'Kurikulum Merdeka Adaptif Berbasis Proyek Kontekstual',
                'strengths' => "Sangat unggul dalam eksplorasi praktik langsung, ketertarikan tinggi pada sains alam dan robotika mekanik.\nMemiliki daya observasi visual yang tajam.",
                'challenges' => "Kurang nyaman dengan duduk diam membaca teks panjang lebih dari 20 menit.\nMemerlukan waktu jeda gerak fisik teratur untuk menjaga konsentrasi optimal.",
                'accommodations' => "Instruksi diberikan dalam poin-poin ringkas bergambar.\nEvaluasi pemahaman diutamakan berupa demonstrasi proyek langsung atau presentasi lisan.",
                'parent_notes' => 'Orang tua mendukung penuh pendampingan belajar di rumah dan memfasilitasi bahan eksperimen botani.',
                'review_date' => now()->addMonth()->format('Y-m-d'),
                'status' => 'aktif',
            ]
        );

        $iep1->goals()->delete(); // Bersihkan goals lama jika ada untuk seed ulang bersih

        $iep1->goals()->createMany([
            [
                'subject_id' => $mathSubject?->id,
                'category' => 'akademik',
                'title' => 'Menganalisis pecahan dan skala rasio melalui simulasi resep masakan',
                'description' => 'Siswa mampu mendemonstrasikan perhitungan pecahan 1/2, 1/4, dan perbandingan porsi resep masakan secara mandiri.',
                'target_date' => now()->addDays(15)->format('Y-m-d'),
                'status' => 'tercapai',
                'evidence_notes' => 'Tuntas pada 5 Oktober: Siswa berhasil membuat takaran adonan kue dengan kalkulasi rasio tepung dan gula yang presisi.',
                'order' => 1,
            ],
            [
                'subject_id' => $scienceSubject?->id,
                'category' => 'keterampilan_hidup',
                'title' => 'Mengelola instalasi kebun sayuran hidroponik & log pengamatan harian',
                'description' => 'Merawat instalasi selada hidroponik, mengecek pH air setiap pagi, dan mencatat pertumbuhan daun selama 4 pekan.',
                'target_date' => now()->addDays(30)->format('Y-m-d'),
                'status' => 'dalam_proses',
                'evidence_notes' => 'Pekan ke-2: Tanaman tumbuh sehat, log pengamatan pH dan nutrisi dicatat rapi di jurnal harian.',
                'order' => 2,
            ],
            [
                'subject_id' => null,
                'category' => 'minat_bakat',
                'title' => 'Mendesain komik digital 4 panel bertema daur air dan konservasi',
                'description' => 'Membuat alur cerita bergambar menggunakan aplikasi grafis sederhana untuk menjelaskan evaporasi dan kondensasi.',
                'target_date' => now()->addDays(45)->format('Y-m-d'),
                'status' => 'dalam_proses',
                'evidence_notes' => null,
                'order' => 3,
            ],
            [
                'subject_id' => null,
                'category' => 'karakter_sosial',
                'title' => 'Mempresentasikan hasil proyek belajar mandiri di depan tutor sebaya',
                'description' => 'Melatih artikulasi bicara, kontak mata, dan menjawab pertanyaan santun selama sesi presentasi 10 menit.',
                'target_date' => now()->addDays(60)->format('Y-m-d'),
                'status' => 'belum_mulai',
                'evidence_notes' => null,
                'order' => 4,
            ],
        ]);

        // IEP Siswa 2 (jika ada siswa lain)
        if ($homeschoolingStudents->count() > 1) {
            $student2 = $homeschoolingStudents->skip(1)->first();
            $iep2 = IndividualizedEducationPlan::updateOrCreate(
                ['student_id' => $student2->id],
                [
                    'academic_year_id' => $academicYear?->id,
                    'semester_id' => $semester?->id,
                    'mentor_id' => $mentor->id,
                    'learning_style' => 'visual',
                    'curriculum_focus' => 'Kurikulum Integrasi STEM & Digital Literacy',
                    'strengths' => 'Kapasitas penalaran logika tinggi, teliti dalam menyusun catatan sistematis menggunakan mind mapping warna.',
                    'challenges' => 'Cenderung perfeksionis sehingga membutuhkan motivasi untuk berani mencoba solusi awal tanpa takut salah.',
                    'accommodations' => 'Pemberian materi dalam bentuk slide infografis visual dan checklist capaian modul bertahap.',
                    'parent_notes' => 'Keluarga rutin mengadakan sesi refleksi mingguan setiap akhir pekan.',
                    'review_date' => now()->addWeeks(3)->format('Y-m-d'),
                    'status' => 'aktif',
                ]
            );

            $iep2->goals()->delete();
            $iep2->goals()->createMany([
                [
                    'subject_id' => $mathSubject?->id,
                    'category' => 'akademik',
                    'title' => 'Menuntaskan seluruh bab jalur belajar Aljabar Mandiri dengan nilai quiz > 80%',
                    'description' => 'Mengikuti alur bab prasyarat secara mandiri dan mengunggah catatan rumus mindmap.',
                    'target_date' => now()->addDays(20)->format('Y-m-d'),
                    'status' => 'tercapai',
                    'evidence_notes' => 'Tuntas: Menyelesaikan Bab 1 & 2 dengan refleksi mandiri sangat mendalam.',
                    'order' => 1,
                ],
                [
                    'subject_id' => null,
                    'category' => 'keterampilan_hidup',
                    'title' => 'Perencanaan anggaran belanja bulanan untuk kebutuhan modul dan buku literatur',
                    'description' => 'Mencatat arus kas sederhana uang saku dan alokasi tabungan pembelian alat tulis.',
                    'target_date' => now()->addDays(25)->format('Y-m-d'),
                    'status' => 'tercapai',
                    'evidence_notes' => 'Tuntas: Laporan anggaran Excel mini berhasil dibuat dan dikonsultasikan dengan orang tua.',
                    'order' => 2,
                ],
                [
                    'subject_id' => null,
                    'category' => 'karakter_sosial',
                    'title' => 'Berpartisipasi aktif dalam sesi konsultasi 1-on-1 bersama guru pendamping',
                    'description' => 'Menyiapkan 3 pertanyaan diskusi sebelum sesi mentoring dimulai.',
                    'target_date' => now()->addDays(40)->format('Y-m-d'),
                    'status' => 'dalam_proses',
                    'evidence_notes' => 'Sudah 2 kali sesi konsultasi berjalan dengan antusiasme yang sangat baik.',
                    'order' => 3,
                ],
            ]);
        }
    }
}
