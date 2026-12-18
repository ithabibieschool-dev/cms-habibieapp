<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\IepGoal;
use App\Models\IndividualizedEducationPlan;
use App\Models\LearningMaterial;
use App\Models\MentoringSession;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentPortfolio;
use App\Models\Subject;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ComprehensiveSampleDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $today = Carbon::today();
        $academicYear = AcademicYear::where('is_active', true)->first() ?? AcademicYear::first();
        $semester = Semester::where('is_active', true)->first() ?? Semester::first();
        $adminUser = User::where('email', 'admin@sekolah.sch.id')->first() ?? User::first();

        // 1. TAMBAH GURU TAMBAHAN JIKA KURANG
        $teacherUsers = [
            [
                'name' => 'Farhan Hakim, M.Pd.',
                'email' => 'farhan.hakim@sekolah.sch.id',
                'nip' => '198804152012011005',
                'nuptk' => '5432765987123456',
                'nik' => '3273011504880005',
                'gender' => 'L',
                'type' => 'guru',
                'employment_status' => 'tetap',
                'phone' => '081234567895',
                'address' => 'Jl. Boulevard No. 12, Bandung',
                'subject_codes' => ['ENG-01'],
            ],
            [
                'name' => 'Rina Marlina, S.Pd.',
                'email' => 'rina.marlina@sekolah.sch.id',
                'nip' => '199108222015032004',
                'nuptk' => '6543876098234567',
                'nik' => '3273012208910006',
                'gender' => 'P',
                'type' => 'guru',
                'employment_status' => 'tetap',
                'phone' => '081234567896',
                'address' => 'Jl. Anggrek No. 45, Bandung',
                'subject_codes' => ['IPS-01', 'PKN-01'],
            ],
            [
                'name' => 'Aris Munandar, S.Pd.',
                'email' => 'aris.munandar@sekolah.sch.id',
                'nip' => '199302102018021008',
                'nuptk' => '7654987109345678',
                'nik' => '3273011002930007',
                'gender' => 'L',
                'type' => 'guru',
                'employment_status' => 'kontrak',
                'phone' => '081234567897',
                'address' => 'Jl. Sukajadi No. 78, Bandung',
                'subject_codes' => ['PJOK-01'],
            ],
        ];

        foreach ($teacherUsers as $tData) {
            $user = User::firstOrCreate(
                ['email' => $tData['email']],
                [
                    'name' => $tData['name'],
                    'password' => Hash::make('password'),
                ]
            );
            $user->assignRole('Guru');

            $emp = Employee::firstOrCreate(
                ['nip' => $tData['nip']],
                [
                    'user_id' => $user->id,
                    'name' => $tData['name'],
                    'nuptk' => $tData['nuptk'],
                    'nik' => $tData['nik'],
                    'gender' => $tData['gender'],
                    'type' => $tData['type'],
                    'employment_status' => $tData['employment_status'],
                    'phone' => $tData['phone'],
                    'email' => $tData['email'],
                    'address' => $tData['address'],
                    'join_date' => Carbon::parse('2020-07-01'),
                    'is_active' => true,
                ]
            );

            $subjectIds = Subject::whereIn('code', $tData['subject_codes'])->pluck('id')->toArray();
            if (!empty($subjectIds)) {
                $emp->subjects()->syncWithoutDetaching($subjectIds);
            }
        }

        // 2. ATUR SUBJECT UNTUK GURU EKSISTING
        $existingTeachers = Employee::where('type', 'guru')->get();
        foreach ($existingTeachers as $t) {
            if (str_contains($t->name, 'Siti Rahmawati')) {
                $sub = Subject::whereIn('code', ['MTK-01'])->pluck('id')->toArray();
                $t->subjects()->syncWithoutDetaching($sub);
            } elseif (str_contains($t->name, 'Budi Santoso')) {
                $sub = Subject::whereIn('code', ['BIN-01', 'SENI-01'])->pluck('id')->toArray();
                $t->subjects()->syncWithoutDetaching($sub);
            } elseif (str_contains($t->name, 'Nurul Hidayah')) {
                $sub = Subject::whereIn('code', ['IPA-01'])->pluck('id')->toArray();
                $t->subjects()->syncWithoutDetaching($sub);
            } elseif (str_contains($t->name, 'Dimas Arya')) {
                $sub = Subject::whereIn('code', ['TIK-01', 'IEP-01', 'LIFESKILL-01'])->pluck('id')->toArray();
                $t->subjects()->syncWithoutDetaching($sub);
            }
        }

        // 3. ASSIGN WALI KELAS UNTUK SEMUA ROMBEL
        $classes = SchoolClass::all();
        $teachers = Employee::whereIn('type', ['guru', 'kepala_sekolah'])->get();

        if ($teachers->isNotEmpty()) {
            foreach ($classes as $idx => $cls) {
                if (!$cls->homeroom_teacher_id) {
                    $assignedTeacher = $teachers->get($idx % $teachers->count());
                    $cls->update(['homeroom_teacher_id' => $assignedTeacher->id]);
                }
            }
        }

        // Pastikan siswa ke-5 memiliki kelas
        $unassignedStudent = Student::whereNull('current_class_id')->first();
        if ($unassignedStudent && $classes->isNotEmpty()) {
            $unassignedStudent->update([
                'current_class_id' => $classes->first()->id,
                'learning_type' => 'reguler',
            ]);
        }

        // 4. SEED MATERI AJAR LENGKAP & BERAGAM (15+ Items)
        $learningMaterialsData = [
            [
                'subject_code' => 'MTK-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'title' => 'Trigonometri Dasar: Sinus, Cosinus, dan Tangen Sudut Istimewa',
                'description' => 'Materi komprehensif konsep perbandingan trigonometri pada segitiga siku-siku beserta tabel sudut istimewa 0°, 30°, 45°, 60°, dan 90°.',
                'type' => 'artikel',
                'content' => "### Konsep Perbandingan Trigonometri\n\nTrigonometri adalah cabang matematika yang mempelajari hubungan antara panjang sisi dan besar sudut pada segitiga.\n\n#### Rumus Dasar Segitiga Siku-siku:\n- **Sinus (sin)** = Sisi Depan / Sisi Miring (Demi)\n- **Cosinus (cos)** = Sisi Samping / Sisi Miring (Sami)\n- **Tangen (tan)** = Sisi Depan / Sisi Samping (Desa)\n\n#### Sudut Istimewa Kuadran I:\n| Sudut | sin | cos | tan |\n|---|---|---|---|\n| 0° | 0 | 1 | 0 |\n| 30° | 1/2 | 1/2√3 | 1/3√3 |\n| 45° | 1/2√2 | 1/2√2 | 1 |\n| 60° | 1/2√3 | 1/2 | √3 |\n| 90° | 1 | 0 | Tak terdefinisi |",
                'external_url' => null,
                'order' => 1,
            ],
            [
                'subject_code' => 'MTK-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'title' => 'Video Penjelasan: Pembuktian Identitas Trigonometri & Soal SBMPTN',
                'description' => 'Tutorial video langkah demi langkah menyelesaikan persamaan identitas trigonometri tingkat lanjut.',
                'type' => 'video',
                'content' => null,
                'external_url' => 'https://www.youtube.com/watch?v=pub_video_trig',
                'order' => 2,
            ],
            [
                'subject_code' => 'IPA-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'title' => 'Struktur Sel Hewan dan Sel Tumbuhan (Sitologi Terapan)',
                'description' => 'Modul materi organel sel: nukleus, mitokondria, retikulum endoplasma, badan golgi, dan vakuola.',
                'type' => 'artikel',
                'content' => "### Pengenalan Sitologi\n\nSel adalah unit struktural dan fungsional terkecil dari makhluk hidup. Terdapat dua kelompok sel utama yaitu sel prokariotik dan sel eukariotik.\n\n#### Perbedaan Utama Sel Hewan vs Tumbuhan:\n1. **Dinding Sel**: Hanya dimiliki oleh sel tumbuhan untuk menjaga bentuk kaku.\n2. **Kloroplas**: Mengandung klorofil untuk proses fotosintesis pada tumbuhan.\n3. **Sentriol**: Membantu pembelahan sel pada sel hewan.\n4. **Vakuola**: Berukuran besar pada sel tumbuhan dewasa, sangat kecil atau tidak ada pada hewan.",
                'external_url' => null,
                'order' => 1,
            ],
            [
                'subject_code' => 'IPA-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'title' => 'Simulasi Lab Virtual: Reaksi Pembakaran Hidrokarbon & Termokimia',
                'description' => 'Tautan ke simulasi interaktif PhET untuk memodelkan reaksi eksoterm dan endoterm secara visual.',
                'type' => 'tautan',
                'content' => null,
                'external_url' => 'https://phet.colorado.edu/sims/html/reaction-rates/latest/reaction-rates_all.html',
                'order' => 2,
            ],
            [
                'subject_code' => 'TIK-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'title' => 'Dasar Pemrograman Web: HTML5 Semantik dan CSS Modern Flexbox',
                'description' => 'Panduan struktur web standar industri: penggunaan header, nav, main, section, article, dan footer.',
                'type' => 'artikel',
                'content' => "### Mengapa HTML Semantik Penting?\n\nHTML semantik memberikan arti pada halaman web bukan sekadar tampilan visual semata. Hal ini sangat berguna untuk:\n1. Aksesibilitas (Screen reader bagi penyandang disabilitas)\n2. SEO (Search Engine Optimization)\n3. Kemudahan perawatan kode tim developer\n\n```html\n<header>\n  <nav>\n    <a href=\"#home\">Beranda</a>\n  </nav>\n</header>\n<main>\n  <article>\n    <h1>Judul Berita</h1>\n    <p>Isi konten berita yang kredibel.</p>\n  </article>\n</main>\n```",
                'external_url' => null,
                'order' => 1,
            ],
            [
                'subject_code' => 'TIK-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'title' => 'Video Tutorial: Membuat Desain Responsive dengan CSS Grid dan Media Query',
                'description' => 'Sesi coding langsung adaptasi tampilan antarmuka dari layar mobile hingga desktop monitor ultra-wide.',
                'type' => 'video',
                'content' => null,
                'external_url' => 'https://www.youtube.com/watch?v=rg7Fvvl3taU',
                'order' => 2,
            ],
            [
                'subject_code' => 'BIN-01',
                'class_id' => 2,
                'grade_level_id' => 10,
                'title' => 'Teks Negosiasi: Struktur, Ciri Kebahasaan, dan Kaidah Santun',
                'description' => 'Pembahasan proses mencapai kesepakatan antara pihak yang memiliki perbedaan kepentingan secara win-win solution.',
                'type' => 'artikel',
                'content' => "### Struktur Teks Negosiasi\n\n1. **Orientasi**: Pembukaan atau salam pembuka dan pengenalan topik yang akan dinegosiasikan.\n2. **Pengajuan**: Pihak pertama mengajukan permintaan atau kebutuhan barang/jasa.\n3. **Penawaran**: Pihak kedua memberikan tanggapan berupa tawaran alternatif atau harga kompromi.\n4. **Persetujuan**: Titik temu kesepakatan kedua belah pihak tanpa ada paksaan.\n5. **Penutup**: Pengakhiran interaksi secara santun dan ramah.",
                'external_url' => null,
                'order' => 1,
            ],
            [
                'subject_code' => 'ENG-01',
                'class_id' => 2,
                'grade_level_id' => 10,
                'title' => 'Professional Business Email Writing & Formal Communication Guide',
                'description' => 'Contoh template surat resmi, etika korespondensi internasional, subject lines efektif, dan closing salutations.',
                'type' => 'artikel',
                'content' => "### Formal Email Structure\n\n- **Subject Line**: Clear, concise, and informative (e.g., `Inquiry: Project Collaboration - SMA Repadu`)\n- **Salutation**: `Dear Mr. Johnson,` or `Dear Hiring Team,`\n- **Opening**: State the purpose directly (`I am writing to express my interest in...`)\n- **Body Paragraph**: Concise explanation with supporting facts\n- **Call to Action (CTA)**: `Please let me know if Friday at 10 AM works for a brief call.`\n- **Sign-off**: `Sincerely,` or `Best regards,` followed by full name and contact information.",
                'external_url' => null,
                'order' => 1,
            ],
            [
                'subject_code' => 'IPS-01',
                'class_id' => 2,
                'grade_level_id' => 10,
                'title' => 'Dinamika Interaksi Sosial dan Pengaruh Globalisasi terhadap Nilai Lokal',
                'description' => 'Kajian sosiologis mengenai perubahan perilaku generasi muda di era serba digital dan pelestarian kearifan nusantara.',
                'type' => 'artikel',
                'content' => "### Faktor Pendorong Perubahan Sosial\n\n1. **Kontak dengan kebudayaan lain**: Melalui media sosial, pariwisata, dan pertukaran pelajar.\n2. **Sistem pendidikan formal yang maju**: Membuka pola pikir kritis dan analitis.\n3. **Toleransi terhadap perbuatan yang menyimpang secara positif**: Menghargai inovasi baru.\n4. **Sistem lapisan masyarakat terbuka (Open Stratification)**: Peluang meraih mobilitas sosial vertikal.",
                'external_url' => null,
                'order' => 1,
            ],
            [
                'subject_code' => 'IEP-01',
                'class_id' => 3,
                'grade_level_id' => 10,
                'title' => 'Panduan Proyek Portofolio Mandiri Siswa Homeschooling 2026',
                'description' => 'Petunjuk teknis perumusan ide riset personal, penyusunan logbook mingguan, dan pengumpulan bukti artefak karya.',
                'type' => 'dokumen',
                'content' => null,
                'external_url' => null,
                'order' => 1,
            ],
            [
                'subject_code' => 'LIFESKILL-01',
                'class_id' => 3,
                'grade_level_id' => 10,
                'title' => 'Manajemen Waktu Mandiri: Teknik Pomodoro dan Time Blocking Belajar Efektif',
                'description' => 'Kiat mengatur ritme harian agar terhindar dari prokrastinasi dan menjaga kesehatan mental serta keseimbangan belajar.',
                'type' => 'artikel',
                'content' => "### Apa itu Teknik Pomodoro?\n\nTeknik Pomodoro dikembangkan oleh Francesco Cirillo pada akhir 1980-an. Idenya adalah membagi waktu kerja menjadi blok-blok fokus selama 25 menit diselingi istirahat singkat.\n\n#### Siklus Pomodoro:\n1. Pilih satu tugas spesifik yang ingin diselesaikan.\n2. Pasang timer selama 25 menit. Fokus tanpa membuka notifikasi gawai.\n3. Setelah alarm berbunyi, istirahat rileks selama 5 menit.\n4. Setiap 4 sesi Pomodoro (100 menit kerja), ambil istirahat panjang 15-30 menit.",
                'external_url' => null,
                'order' => 2,
            ],
            [
                'subject_code' => 'SENI-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'title' => 'Prinsip Desain Visual: Proporsi, Keseimbangan, dan Harmoni Warna',
                'description' => 'Dasar teori warna lingkaran Itten, kontras, ritme visual, dan penerapannya dalam karya grafis digital.',
                'type' => 'artikel',
                'content' => "### Lingkaran Warna (Color Wheel)\n\n- **Warna Primer**: Merah, Kuning, Biru\n- **Warna Sekunder**: Campuran dua primer (Oranye, Hijau, Ungu)\n- **Warna Tersier**: Campuran warna primer dan sekunder terdekat\n\n#### Harmoni Warna Populer:\n1. **Monokromatik**: Variasi saturasi dan gelap-terang satu warna dasar\n2. **Komplementer**: Dua warna yang berhadapan langsung pada roda warna (contoh: Biru dan Oranye)\n3. **Analogous**: Tiga warna yang letaknya bersebelahan",
                'external_url' => null,
                'order' => 1,
            ],
            [
                'subject_code' => 'PKN-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'title' => 'Kedaulatan Rakyat dan Sistem Demokrasi Konstitusional di Indonesia',
                'description' => 'Penjelasan landasan hukum UUD NRI 1945, pembagian kekuasaan Trias Politika, dan peran lembaga negara.',
                'type' => 'artikel',
                'content' => "### Pokok Pikiran Kedaulatan Rakyat\n\nPasal 1 Ayat (2) UUD 1945 menyatakan bahwa: *\"Kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar.\"*\n\n#### Pemisahan Kekuasaan:\n- **Legislatif**: MPR, DPR, DPD (Pembuat undang-undang)\n- **Eksekutif**: Presiden dan Wakil Presiden (Pelaksana undang-undang)\n- **Yudikatif**: Mahkamah Agung, Mahkamah Konstitusi, Komisi Yudisial (Pengawas peradilan)",
                'external_url' => null,
                'order' => 1,
            ],
            [
                'subject_code' => 'PJOK-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'title' => 'Kebugaran Jasmani: Komponen Daya Tahan Kardiovaskular & Kekuatan Otot',
                'description' => 'Pengukuran kebugaran mandiri dengan Harvard Step Test, lari multistage (beep test), dan peregangan dinamis.',
                'type' => 'artikel',
                'content' => "### 5 Komponen Utama Kebugaran Fisik\n\n1. **Cardiovascular Endurance**: Kemampuan jantung memompa oksigen secara optimal.\n2. **Muscular Strength**: Tenaga maksimal yang dapat dihasilkan otot.\n3. **Muscular Endurance**: Kemampuan otot melakukan kontraksi berulang tanpa kelelahan cepat.\n4. **Flexibility**: Kelenturan persendian bergerak secara leluasa.\n5. **Body Composition**: Perbandingan massa otot, tulang, dan lemak tubuh.",
                'external_url' => null,
                'order' => 1,
            ],
        ];

        foreach ($learningMaterialsData as $m) {
            $subj = Subject::where('code', $m['subject_code'])->first();
            if (!$subj) continue;

            LearningMaterial::firstOrCreate(
                [
                    'title' => $m['title'],
                    'subject_id' => $subj->id,
                ],
                [
                    'school_class_id' => $m['class_id'],
                    'grade_level_id' => $m['grade_level_id'],
                    'uploaded_by' => $adminUser->id,
                    'academic_year_id' => $academicYear->id,
                    'description' => $m['description'],
                    'type' => $m['type'],
                    'content' => $m['content'],
                    'external_url' => $m['external_url'],
                    'order' => $m['order'],
                    'is_published' => true,
                ]
            );
        }

        // 5. SEED TUGAS (ASSIGNMENTS) & PENGUMPULAN (SUBMISSIONS)
        $teacherBudi = Employee::where('name', 'like', '%Budi Santoso%')->first() ?? $teachers->first();
        $teacherSiti = Employee::where('name', 'like', '%Siti Rahmawati%')->first() ?? $teachers->first();
        $teacherNurul = Employee::where('name', 'like', '%Nurul Hidayah%')->first() ?? $teachers->first();
        $teacherDimas = Employee::where('name', 'like', '%Dimas Arya%')->first() ?? $teachers->first();

        $assignmentsData = [
            [
                'title' => 'Tugas 01: Analisis Masalah Sudut Elevasi Menggunakan Trigonometri',
                'subject_code' => 'MTK-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'teacher_id' => $teacherSiti->id,
                'instructions' => "Hitunglah tinggi tiang bendera jika diketahui jarak pengamat dari tiang 15 meter, sudut elevasi 45°, dan tinggi mata pengamat dari tanah 1,6 meter. Sertakan sketsa gambar segitiga dan langkah perhitungan lengkap.",
                'submission_type' => 'file_upload',
                'due_date' => $today->copy()->addDays(5)->setTime(23, 59),
                'max_score' => 100,
                'status' => 'published',
            ],
            [
                'title' => 'Tugas 02: Laporan Praktikum Pengamatan Jaringan Daun Tumbuhan',
                'subject_code' => 'IPA-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'teacher_id' => $teacherNurul->id,
                'instructions' => "Buatlah laporan praktikum mikroskopis daun Rhoeo discolor. Dokumentasikan stomata yang terbuka dan tertutup serta jelaskan pengaruh larutan garam terhadap plasmolisis sel.",
                'submission_type' => 'file_upload',
                'due_date' => $today->copy()->addDays(3)->setTime(23, 59),
                'max_score' => 100,
                'status' => 'published',
            ],
            [
                'title' => 'Tugas 03: Pembuatan Halaman Web Profil Portofolio Pribadi (HTML & CSS)',
                'subject_code' => 'TIK-01',
                'class_id' => 1,
                'grade_level_id' => 10,
                'teacher_id' => $teacherDimas->id,
                'instructions' => "Buat satu halaman web portofolio responsive berisi: Header identitas, bagian Tentang Saya, Daftar Keterampilan, dan Kontak. Kumpulkan link repository GitHub dan screenshot hasil akhir.",
                'submission_type' => 'text_entry',
                'due_date' => $today->copy()->addDays(7)->setTime(23, 59),
                'max_score' => 100,
                'status' => 'published',
            ],
            [
                'title' => 'Tugas 04: Penulisan Naskah Dialog Teks Negosiasi Jual Beli UMKM',
                'subject_code' => 'BIN-01',
                'class_id' => 2,
                'grade_level_id' => 10,
                'teacher_id' => $teacherBudi->id,
                'instructions' => "Tuliskan naskah dialog negosiasi antara pembeli dan pengrajin batik lokal dengan memuat kelima struktur negosiasi secara runut dan menggunakan kalimat santun serta persuasif.",
                'submission_type' => 'text_entry',
                'due_date' => $today->copy()->addDays(2)->setTime(23, 59),
                'max_score' => 100,
                'status' => 'published',
            ],
            [
                'title' => 'Tugas 05: Esai Refleksi Belajar Mandiri & Jurnal Mingguan IEP',
                'subject_code' => 'IEP-01',
                'class_id' => 3,
                'grade_level_id' => 10,
                'teacher_id' => $teacherDimas->id,
                'instructions' => "Tuliskan refleksi 400 kata tentang kemajuan proyek mandiri bulan ini, tantangan yang dihadapi, dan strategi perbaikan untuk bulan berikutnya.",
                'submission_type' => 'text_entry',
                'due_date' => $today->copy()->addDays(4)->setTime(23, 59),
                'max_score' => 100,
                'status' => 'published',
            ],
        ];

        foreach ($assignmentsData as $aData) {
            $subj = Subject::where('code', $aData['subject_code'])->first();
            if (!$subj) continue;

            $assignment = Assignment::firstOrCreate(
                [
                    'title' => $aData['title'],
                    'subject_id' => $subj->id,
                    'school_class_id' => $aData['class_id'],
                ],
                [
                    'grade_level_id' => $aData['grade_level_id'],
                    'teacher_id' => $aData['teacher_id'],
                    'academic_year_id' => $academicYear->id,
                    'semester_id' => $semester?->id,
                    'instructions' => $aData['instructions'],
                    'submission_type' => $aData['submission_type'],
                    'due_date' => $aData['due_date'],
                    'max_score' => $aData['max_score'],
                    'status' => $aData['status'],
                ]
            );

            // Seed submissions dari siswa pada kelas bersangkutan
            $studentsInClass = Student::where('current_class_id', $aData['class_id'])->get();
            foreach ($studentsInClass as $st) {
                AssignmentSubmission::firstOrCreate(
                    [
                        'assignment_id' => $assignment->id,
                        'student_id' => $st->id,
                    ],
                    [
                        'submitted_at' => $today->copy()->subDay()->setTime(14, 30),
                        'status' => 'graded',
                        'content' => "Berikut adalah hasil pengerjaan {$assignment->title} oleh {$st->name}. Seluruh instruksi dan langkah kerja telah diselesaikan sesuai rubrik yang diberikan.",
                        'file_path' => 'submissions/tugas_jawaban_' . $st->id . '.pdf',
                        'file_name' => 'Dokumen_Tugas_' . $st->name . '.pdf',
                        'file_size' => 1420500,
                        'score' => rand(85, 96),
                        'feedback' => 'Pengerjaan sangat terstruktur, pemahaman konsep jelas dan penjelasan langkah sangat sistematis. Pertahankan prestasimu!',
                        'graded_at' => $today->copy()->setTime(16, 00),
                        'graded_by' => $adminUser->id,
                    ]
                );
            }
        }

        // 6. SEED IEP (INDIVIDUALIZED EDUCATION PLAN) & GOALS
        $homeschoolingStudents = Student::where('learning_type', 'homeschooling')->get();
        if ($homeschoolingStudents->isEmpty()) {
            $homeschoolingStudents = Student::where('current_class_id', 3)->get();
        }

        foreach ($homeschoolingStudents as $hsStudent) {
            $iep = IndividualizedEducationPlan::firstOrCreate(
                [
                    'student_id' => $hsStudent->id,
                    'academic_year_id' => $academicYear->id,
                ],
                [
                    'semester_id' => $semester?->id,
                    'mentor_id' => $teacherDimas->user_id ?? $adminUser->id,
                    'learning_style' => 'visual',
                    'strengths' => 'Memiliki ketertarikan tinggi pada pemrograman komputer, desain digital, dan eksplorasi sains mandiri. Cepat memahami logika algoritma.',
                    'challenges' => 'Perlu bimbingan teratur dalam manajemen jadwal belajar harian dan penulisan laporan refleksi secara konsisten.',
                    'accommodations' => 'Pemberian instruksi tertulis dengan checklist visual, sesi tanya jawab mingguan dengan mentor, dan jadwal belajar fleksibel berbasis target proyek.',
                    'curriculum_focus' => 'Penguatan Literasi Sains, Pemrograman Web Fullstack, dan Keterampilan Komunikasi Proyek Mandiri.',
                    'status' => 'aktif',
                    'review_date' => $today->copy()->addMonths(3),
                    'parent_notes' => 'Orang tua sangat mendukung proyek coding mandiri dan memfasilitasi perangkat komputer serta koneksi internet berkecepatan tinggi.',
                ]
            );

            // Tambahkan Goals
            $goalsData = [
                [
                    'category' => 'akademik',
                    'title' => 'Menyelesaikan Modul Pemrograman Algoritma dan Struktur Data',
                    'description' => 'Mampu mengimplementasikan logika percabangan, perulangan, dan manipulasi data array dalam JavaScript.',
                    'target_date' => $today->copy()->addMonths(1),
                    'status' => 'tercapai',
                    'evidence_notes' => 'Telah membuat aplikasi mini kalkulator dan to-do list interaktif.',
                    'order' => 1,
                ],
                [
                    'category' => 'minat_bakat',
                    'title' => 'Membangun Aplikasi Web Sekolah Portofolio Berbasis React',
                    'description' => 'Membuat antarmuka web modern dengan komponen reaktif dan integrasi styling Tailwind.',
                    'target_date' => $today->copy()->addMonths(2),
                    'status' => 'dalam_proses',
                    'evidence_notes' => 'Prototipe desain telah selesai dibuat dan kode awal di-push ke GitHub.',
                    'order' => 2,
                ],
                [
                    'category' => 'karakter_sosial',
                    'title' => 'Kedisiplinan Jurnal Belajar Harian Minimal 90% Hari Aktif',
                    'description' => 'Mencatat aktivitas belajar dan refleksi mingguan pada sistem LMS secara rutin.',
                    'target_date' => $today->copy()->addMonths(3),
                    'status' => 'dalam_proses',
                    'evidence_notes' => 'Rata-rata pengisian jurnal bulan ini mencapai 88%.',
                    'order' => 3,
                ],
            ];

            foreach ($goalsData as $g) {
                IepGoal::firstOrCreate(
                    [
                        'iep_id' => $iep->id,
                        'title' => $g['title'],
                    ],
                    [
                        'category' => $g['category'],
                        'description' => $g['description'],
                        'target_date' => $g['target_date'],
                        'status' => $g['status'],
                        'evidence_notes' => $g['evidence_notes'],
                        'order' => $g['order'],
                    ]
                );
            }
        }

        // 7. SEED PORTOFOLIO SISWA LENGKAP (10+ Items)
        $allStudents = Student::all();
        $portfolioData = [
            [
                'title' => 'Aplikasi Pengingat Jadwal Belajar Interaktif Berbasis Web',
                'category' => 'teknologi_coding',
                'description' => 'Proyek pengembangan aplikasi berbasis web untuk membantu siswa menjadwalkan sesi belajar mandiri dengan notifikasi audio dan penyimpanan lokal.',
                'reflection' => 'Melalui pembuatan proyek ini, saya memahami pentingnya asynchronous programming dan arsitektur komponen reusable.',
                'media_type' => 'tautan_eksternal',
                'media_url' => 'https://github.com/siswa-repadu/study-timer-app',
                'status' => 'tervalidasi',
                'teacher_feedback' => 'Karya yang sangat solutif dan inovatif. Kerapian penulisan kode dan dokumentasi README sangat baik!',
                'is_featured' => true,
            ],
            [
                'title' => 'Desain Identitas Visual & Maskot Festival Seni Nusantara',
                'category' => 'karya_seni',
                'description' => 'Ilustrasi vektor digital maskot burung Cendrawasih bergaya modern dengan palet warna cerah untuk branding kegiatan pameran seni sekolah.',
                'reflection' => 'Saya mengeksplorasi penggunaan software vektor dan belajar bagaimana warna merepresentasikan semangat generasi muda.',
                'media_type' => 'gambar',
                'media_path' => 'portfolios/maskot_festival_seni.png',
                'file_name' => 'Vector_Mascot_Art.png',
                'file_size' => 2450000,
                'status' => 'tervalidasi',
                'teacher_feedback' => 'Estetika visual sangat memikat dan perpaduan warnanya sangat harmonis.',
                'is_featured' => true,
            ],
            [
                'title' => 'Riset Ilmiah: Daur Ulang Limbah Plastik Menjadi Paving Block Ramah Lingkungan',
                'category' => 'proyek_sains',
                'description' => 'Riset eksperimen pembuatan paving block ramah lingkungan dari lelehan limbah botol plastik HDPE dan pasir pantai.',
                'reflection' => 'Pengalaman berharga saat mempresentasikan data hasil uji kuat tekan di hadapan dewan juri akademisi universitas.',
                'media_type' => 'dokumen',
                'media_path' => 'portfolios/sertifikat_lomba_ktik.pdf',
                'file_name' => 'Piagam_Juara_2_LKTI.pdf',
                'file_size' => 1100200,
                'status' => 'tervalidasi',
                'teacher_feedback' => 'Prestasi membanggakan! Terus kembangkan riset ini hingga ke tingkat nasional.',
                'is_featured' => true,
            ],
            [
                'title' => 'Antologi Cerpen & Puisi Refleksi Diri: Merajut Asa Remaja',
                'category' => 'literasi_menulis',
                'description' => 'Kumpulan 10 cerita pendek bertema pencarian jati diri, persahabatan di sekolah, dan dedikasi kepada orang tua.',
                'reflection' => 'Menulis membantu saya mengekspresikan emosi secara positif dan melatih sensitivitas bahasa.',
                'media_type' => 'dokumen',
                'media_path' => 'portfolios/antologi_cerpen.pdf',
                'file_name' => 'Buku_Antologi_Cerpen.pdf',
                'file_size' => 1890000,
                'status' => 'tervalidasi',
                'teacher_feedback' => 'Diksi yang digunakan kaya dan alur cerita sangat menyentuh pembaca.',
                'is_featured' => false,
            ],
            [
                'title' => 'Dokumentasi Robotik Line Follower Berbasis Mikrokontroler Arduino',
                'category' => 'keterampilan_hidup',
                'description' => 'Perakitan sirkuit sensor inframerah dan pemrograman motor driver untuk robot pembaca garis lintasan cepat.',
                'reflection' => 'Belajar troubleshooting sirkuit elektronik dan kalibrasi sensor cahaya terhadap berbagai jenis warna lantai.',
                'media_type' => 'video',
                'media_url' => 'https://www.youtube.com/watch?v=robot_line_follower_demo',
                'status' => 'tervalidasi',
                'teacher_feedback' => 'Kerja tim dan ketelitian teknis yang sangat bagus.',
                'is_featured' => false,
            ],
        ];

        foreach ($allStudents as $stIdx => $student) {
            foreach ($portfolioData as $pIdx => $p) {
                // Beri beberapa portofolio untuk setiap siswa
                if ($pIdx % 2 === $stIdx % 2 || $pIdx === 0) {
                    StudentPortfolio::firstOrCreate(
                        [
                            'student_id' => $student->id,
                            'title' => $p['title'],
                        ],
                        [
                            'academic_year_id' => $academicYear->id,
                            'category' => $p['category'],
                            'activity_date' => $today->copy()->subDays(rand(5, 60)),
                            'description' => $p['description'],
                            'reflection' => $p['reflection'],
                            'media_type' => $p['media_type'],
                            'media_path' => $p['media_path'] ?? null,
                            'media_url' => $p['media_url'] ?? null,
                            'file_name' => $p['file_name'] ?? null,
                            'file_size' => $p['file_size'] ?? null,
                            'status' => $p['status'],
                            'reviewed_by' => $adminUser->id,
                            'reviewed_at' => $today->copy()->subDays(rand(1, 4)),
                            'teacher_feedback' => $p['teacher_feedback'],
                            'is_featured' => $p['is_featured'],
                        ]
                    );
                }
            }
        }

        // 8. SEED SESI MENTORING SISWA
        foreach ($allStudents as $st) {
            MentoringSession::firstOrCreate(
                [
                    'student_id' => $st->id,
                    'title' => 'Konsultasi Perencanaan Belajar & Portofolio Karya',
                ],
                [
                    'mentor_id' => $teacherDimas->user_id ?? $adminUser->id,
                    'academic_year_id' => $academicYear->id,
                    'session_date' => $today->copy()->addDays(rand(1, 5)),
                    'start_time' => '13:00',
                    'end_time' => '14:00',
                    'session_type' => 'luring',
                    'location' => 'Ruang Konsultasi & Bimbingan Belajar',
                    'status' => 'dijadwalkan',
                    'student_notes' => 'Ingin mendiskusikan topik karya tulis ilmiah dan revisi artefak portofolio coding.',
                    'mentor_notes' => 'Persiapkan draf artikel dan rencana timeline pengerjaan sebelum sesi dimulai.',
                    'action_items' => "- Finalisasi topik riset\n- Review kode repositori\n- Rencana publikasi karya",
                ]
            );
        }

        // 9. SEED JADWAL PELAJARAN LENGKAP (TEACHING SCHEDULES) UNTUK SEMUA ROMBEL & GURU
        // Supaya tidak ada konflik jadwal:
        // Setiap slot waktu per hari memiliki 1 kelas, 1 guru, 1 ruang!
        $allTeachers = Employee::whereIn('type', ['guru', 'kepala_sekolah'])->get();
        $subjectMTK = Subject::where('code', 'MTK-01')->first();
        $subjectBIN = Subject::where('code', 'BIN-01')->first();
        $subjectENG = Subject::where('code', 'ENG-01')->first();
        $subjectIPA = Subject::where('code', 'IPA-01')->first();
        $subjectIPS = Subject::where('code', 'IPS-01')->first();
        $subjectTIK = Subject::where('code', 'TIK-01')->first();
        $subjectPAI = Subject::where('code', 'PAI-01')->first();
        $subjectPKN = Subject::where('code', 'PKN-01')->first();
        $subjectPJOK = Subject::where('code', 'PJOK-01')->first();
        $subjectSENI = Subject::where('code', 'SENI-01')->first();

        $tSiti = Employee::where('name', 'like', '%Siti Rahmawati%')->first() ?? $allTeachers[0];
        $tBudi = Employee::where('name', 'like', '%Budi Santoso%')->first() ?? $allTeachers[1];
        $tNurul = Employee::where('name', 'like', '%Nurul Hidayah%')->first() ?? $allTeachers[2];
        $tDimas = Employee::where('name', 'like', '%Dimas Arya%')->first() ?? $allTeachers[3];
        $tFarhan = Employee::where('name', 'like', '%Farhan Hakim%')->first() ?? $allTeachers[0];
        $tRina = Employee::where('name', 'like', '%Rina Marlina%')->first() ?? $allTeachers[1];
        $tAris = Employee::where('name', 'like', '%Aris Munandar%')->first() ?? $allTeachers[2];

        // Definisi jadwal mingguan per kelas tanpa konflik guru / ruang
        $scheduleMatrix = [
            // SENIN
            ['class_id' => 1, 'subject_id' => $subjectMTK->id, 'teacher_id' => $tSiti->id, 'day' => 'Senin', 'start' => '07:30', 'end' => '09:00', 'room' => 'Ruang 10-IPA-1', 'topic' => 'Trigonometri Dasar'],
            ['class_id' => 1, 'subject_id' => $subjectBIN->id, 'teacher_id' => $tBudi->id, 'day' => 'Senin', 'start' => '09:15', 'end' => '10:45', 'room' => 'Ruang 10-IPA-1', 'topic' => 'Teks Negosiasi & Debat'],
            ['class_id' => 1, 'subject_id' => $subjectTIK->id, 'teacher_id' => $tDimas->id, 'day' => 'Senin', 'start' => '11:00', 'end' => '12:30', 'room' => 'Lab Komputer 1', 'topic' => 'Pemrograman Web HTML/CSS'],

            ['class_id' => 2, 'subject_id' => $subjectIPS->id, 'teacher_id' => $tRina->id, 'day' => 'Senin', 'start' => '07:30', 'end' => '09:00', 'room' => 'Ruang 10-IPS-1', 'topic' => 'Interaksi Sosial & Globalisasi'],
            ['class_id' => 2, 'subject_id' => $subjectENG->id, 'teacher_id' => $tFarhan->id, 'day' => 'Senin', 'start' => '09:15', 'end' => '10:45', 'room' => 'Ruang 10-IPS-1', 'topic' => 'Grammar & Professional Writing'],
            ['class_id' => 2, 'subject_id' => $subjectMTK->id, 'teacher_id' => $tSiti->id, 'day' => 'Senin', 'start' => '11:00', 'end' => '12:30', 'room' => 'Ruang 10-IPS-1', 'topic' => 'Persamaan & Fungsi Kuadrat'],

            ['class_id' => 3, 'subject_id' => $subjectTIK->id, 'teacher_id' => $tDimas->id, 'day' => 'Senin', 'start' => '08:00', 'end' => '09:30', 'room' => 'Daring / Google Meet', 'topic' => 'Asistensi Coding Mandiri'],
            ['class_id' => 3, 'subject_id' => $subjectBIN->id, 'teacher_id' => $tBudi->id, 'day' => 'Senin', 'start' => '11:00', 'end' => '12:30', 'room' => 'Daring / Google Meet', 'topic' => 'Literasi Kritis & Riset'],

            ['class_id' => 4, 'subject_id' => $subjectIPA->id, 'teacher_id' => $tNurul->id, 'day' => 'Senin', 'start' => '07:30', 'end' => '09:00', 'room' => 'Lab Biologi', 'topic' => 'Struktur Sel & Jaringan'],
            ['class_id' => 4, 'subject_id' => $subjectPJOK->id, 'teacher_id' => $tAris->id, 'day' => 'Senin', 'start' => '09:15', 'end' => '10:45', 'room' => 'Lapangan Olahraga', 'topic' => 'Kebugaran Jasmani & Atletik'],

            // SELASA
            ['class_id' => 1, 'subject_id' => $subjectIPA->id, 'teacher_id' => $tNurul->id, 'day' => 'Selasa', 'start' => '07:30', 'end' => '09:00', 'room' => 'Lab Biologi', 'topic' => 'Praktikum Mikroskop Daun'],
            ['class_id' => 1, 'subject_id' => $subjectENG->id, 'teacher_id' => $tFarhan->id, 'day' => 'Selasa', 'start' => '09:15', 'end' => '10:45', 'room' => 'Ruang 10-IPA-1', 'topic' => 'Reading Comprehension & Vocab'],
            ['class_id' => 1, 'subject_id' => $subjectPKN->id, 'teacher_id' => $tRina->id, 'day' => 'Selasa', 'start' => '11:00', 'end' => '12:30', 'room' => 'Ruang 10-IPA-1', 'topic' => 'Sistem Hukum & Peradilan'],

            ['class_id' => 2, 'subject_id' => $subjectBIN->id, 'teacher_id' => $tBudi->id, 'day' => 'Selasa', 'start' => '07:30', 'end' => '09:00', 'room' => 'Ruang 10-IPS-1', 'topic' => 'Struktur Kebahasaan Teks'],
            ['class_id' => 2, 'subject_id' => $subjectSENI->id, 'teacher_id' => $tBudi->id, 'day' => 'Selasa', 'start' => '09:15', 'end' => '10:45', 'room' => 'Studio Seni', 'topic' => 'Teori Warna & Desain Visual'],

            ['class_id' => 3, 'subject_id' => $subjectIPA->id, 'teacher_id' => $tNurul->id, 'day' => 'Selasa', 'start' => '09:15', 'end' => '10:45', 'room' => 'Daring / Rumah', 'topic' => 'Eksplorasi Sains Lingkungan'],

            ['class_id' => 4, 'subject_id' => $subjectMTK->id, 'teacher_id' => $tSiti->id, 'day' => 'Selasa', 'start' => '07:30', 'end' => '09:00', 'room' => 'Ruang 11-IPA-1', 'topic' => 'Turunan Fungsi Aljabar'],
            ['class_id' => 4, 'subject_id' => $subjectTIK->id, 'teacher_id' => $tDimas->id, 'day' => 'Selasa', 'start' => '09:15', 'end' => '10:45', 'room' => 'Lab Komputer 1', 'topic' => 'Basis Data & SQL Lanjutan'],

            // RABU
            ['class_id' => 1, 'subject_id' => $subjectPAI->id, 'teacher_id' => $tRina->id, 'day' => 'Rabu', 'start' => '07:30', 'end' => '09:00', 'room' => 'Ruang 10-IPA-1', 'topic' => 'Akhlak Terpuji & Integritas'],
            ['class_id' => 1, 'subject_id' => $subjectIPS->id, 'teacher_id' => $tRina->id, 'day' => 'Rabu', 'start' => '09:15', 'end' => '10:45', 'room' => 'Ruang 10-IPA-1', 'topic' => 'Konsep Ekonomi Pasar'],
            ['class_id' => 1, 'subject_id' => $subjectSENI->id, 'teacher_id' => $tBudi->id, 'day' => 'Rabu', 'start' => '11:00', 'end' => '12:30', 'room' => 'Studio Seni', 'topic' => 'Karya Dua Dimensi'],

            ['class_id' => 2, 'subject_id' => $subjectPJOK->id, 'teacher_id' => $tAris->id, 'day' => 'Rabu', 'start' => '07:30', 'end' => '09:00', 'room' => 'Lapangan Olahraga', 'topic' => 'Senam Kebugaran & Voli'],
            ['class_id' => 2, 'subject_id' => $subjectTIK->id, 'teacher_id' => $tDimas->id, 'day' => 'Rabu', 'start' => '09:15', 'end' => '10:45', 'room' => 'Lab Komputer 1', 'topic' => 'Literasi Digital & Etika Medsos'],

            ['class_id' => 3, 'subject_id' => $subjectMTK->id, 'teacher_id' => $tSiti->id, 'day' => 'Rabu', 'start' => '08:00', 'end' => '09:30', 'room' => 'Daring / Rumah', 'topic' => 'Matematika Terapan & Logika'],

            ['class_id' => 4, 'subject_id' => $subjectENG->id, 'teacher_id' => $tFarhan->id, 'day' => 'Rabu', 'start' => '07:30', 'end' => '09:00', 'room' => 'Ruang 11-IPA-1', 'topic' => 'Academic Essay Writing'],
            ['class_id' => 4, 'subject_id' => $subjectBIN->id, 'teacher_id' => $tBudi->id, 'day' => 'Rabu', 'start' => '09:15', 'end' => '10:45', 'room' => 'Ruang 11-IPA-1', 'topic' => 'Artikel Ilmiah Populer'],

            // KAMIS
            ['class_id' => 1, 'subject_id' => $subjectPJOK->id, 'teacher_id' => $tAris->id, 'day' => 'Kamis', 'start' => '07:30', 'end' => '09:00', 'room' => 'Lapangan Olahraga', 'topic' => 'Permainan Bola Besar & Kerjasama'],
            ['class_id' => 1, 'subject_id' => $subjectMTK->id, 'teacher_id' => $tSiti->id, 'day' => 'Kamis', 'start' => '09:15', 'end' => '10:45', 'room' => 'Ruang 10-IPA-1', 'topic' => 'Latihan Soal Trigonometri'],

            ['class_id' => 2, 'subject_id' => $subjectPKN->id, 'teacher_id' => $tRina->id, 'day' => 'Kamis', 'start' => '07:30', 'end' => '09:00', 'room' => 'Ruang 10-IPS-1', 'topic' => 'Hak Asasi Manusia & UUD 1945'],
            ['class_id' => 2, 'subject_id' => $subjectIPA->id, 'teacher_id' => $tNurul->id, 'day' => 'Kamis', 'start' => '09:15', 'end' => '10:45', 'room' => 'Lab Biologi', 'topic' => 'Pemanasan Global & Iklim'],

            ['class_id' => 4, 'subject_id' => $subjectIPA->id, 'teacher_id' => $tNurul->id, 'day' => 'Kamis', 'start' => '07:30', 'end' => '09:00', 'room' => 'Lab Fisika', 'topic' => 'Hukum Termodinamika'],
            ['class_id' => 4, 'subject_id' => $subjectMTK->id, 'teacher_id' => $tSiti->id, 'day' => 'Kamis', 'start' => '11:00', 'end' => '12:30', 'room' => 'Ruang 11-IPA-1', 'topic' => 'Integral Tak Tentu'],

            // JUMAT
            ['class_id' => 1, 'subject_id' => $subjectPAI->id, 'teacher_id' => $tRina->id, 'day' => 'Jumat', 'start' => '07:30', 'end' => '09:00', 'room' => 'Aula Utama', 'topic' => 'Penguatan Karakter & P5'],
            ['class_id' => 2, 'subject_id' => $subjectPAI->id, 'teacher_id' => $tRina->id, 'day' => 'Jumat', 'start' => '09:15', 'end' => '10:45', 'room' => 'Aula Utama', 'topic' => 'Bimbingan Konseling & Diskusi Kelas'],
            ['class_id' => 3, 'subject_id' => $subjectTIK->id, 'teacher_id' => $tDimas->id, 'day' => 'Jumat', 'start' => '08:00', 'end' => '09:30', 'room' => 'Daring / Google Meet', 'topic' => 'Review Mingguan IEP & Portofolio'],
            ['class_id' => 4, 'subject_id' => $subjectTIK->id, 'teacher_id' => $tDimas->id, 'day' => 'Jumat', 'start' => '09:45', 'end' => '11:15', 'room' => 'Lab Komputer 1', 'topic' => 'Proyek Web Fullstack Bersama'],
        ];

        foreach ($scheduleMatrix as $item) {
            Schedule::firstOrCreate(
                [
                    'academic_year_id' => $academicYear->id,
                    'school_class_id' => $item['class_id'],
                    'day_of_week' => $item['day'],
                    'start_time' => $item['start'],
                ],
                [
                    'subject_id' => $item['subject_id'],
                    'employee_id' => $item['teacher_id'],
                    'end_time' => $item['end'],
                    'room' => $item['room'],
                    'topic' => $item['topic'],
                    'notes' => 'Jadwal reguler KBM semester ganjil.',
                    'is_active' => true,
                ]
            );
        }

        echo "Comprehensive Sample Data seeded successfully!\n";
    }
}
