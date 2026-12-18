<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\AdmissionFeeComponent;
use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Setting;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\StudentLevelProgress;
use App\Models\StudentPayment;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use App\Models\TrialClassDiagnostic;
use App\Models\TrialClassOffer;
use App\Models\TrialClassTeacherRecommendation;
use App\Models\TrialObservationAspect;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RichVariedDummySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::transaction(function () {
            $this->command->info('Seeding Rich Varied Dummy Data for all layers and features...');

            $academicYear = AcademicYear::where('is_active', true)->first() ?? AcademicYear::first();
            $adminUser = User::where('email', 'admin@sekolah.sch.id')->first() ?? User::first();

            // =========================================================================
            // 1. SETUP MULTI-CABANG SEKOLAH (School Branches)
            // =========================================================================
            $branchPusat = SchoolBranch::firstOrCreate(
                ['code' => 'HBB-PST'],
                [
                    'name' => 'Habibie School Pusat (Kampus Utama)',
                    'type' => 'pusat',
                    'curriculum_mode' => 'integrated',
                    'address' => 'Jl. Ir. H. Juanda No. 120, Dago, Bandung',
                    'phone' => '022-2501234',
                    'email' => 'pusat@habibieschool.sch.id',
                    'head_name' => 'Dr. Budi Santoso, M.Ed.',
                    'is_active' => true,
                ]
            );

            $branchDirgantara = SchoolBranch::firstOrCreate(
                ['code' => 'HBB-DGT'],
                [
                    'name' => 'Habibie Dirgantara (Cabang Mandiri)',
                    'type' => 'cabang_sekolah',
                    'curriculum_mode' => 'independent',
                    'address' => 'Jl. Dirgantara No. 15, Pekanbaru, Riau',
                    'phone' => '0761-889901',
                    'email' => 'dirgantara@habibieschool.sch.id',
                    'head_name' => 'Mira Astuti, M.Pd.',
                    'is_active' => true,
                ]
            );

            $branchInklusi = SchoolBranch::firstOrCreate(
                ['code' => 'HBB-INK'],
                [
                    'name' => 'Habibie Inklusi & Tumbuh Kembang',
                    'type' => 'unit_khusus',
                    'curriculum_mode' => 'adaptive_iep',
                    'address' => 'Jl. TB Simatupang No. 88, Cilandak, Jakarta Selatan',
                    'phone' => '021-7890123',
                    'email' => 'inklusi@habibieschool.sch.id',
                    'head_name' => 'Siti Rahmawati, M.Psi., Psikolog',
                    'is_active' => true,
                ]
            );

            // =========================================================================
            // 2. SETUP PENGATURAN KEUANGAN SISTEM (Finance Settings)
            // =========================================================================
            $financeSettings = [
                'finance_invoice_due_day' => '10',
                'finance_invoice_prefix' => 'INV/{YEAR}/{MONTH}/',
                'finance_receipt_prefix' => 'KWT/{YEAR}/{MONTH}/',
                'finance_treasurer_name' => 'Hj. Nurul Indah, S.E., Ak.',
                'finance_treasurer_nip' => '198506152010012004',
                'finance_bank_name' => 'Bank Syariah Indonesia (BSI)',
                'finance_bank_account_number' => '7112233445',
                'finance_bank_account_holder' => 'Yayasan Pendidikan Habibie Bina Insani',
                'finance_bos_allocation_per_student' => '900000',
                'finance_collectibility_target_percent' => '92',
            ];

            foreach ($financeSettings as $key => $val) {
                Setting::updateOrCreate(['key' => $key], ['value' => $val]);
            }

            // =========================================================================
            // 3. LAYER 1: STRUKTUR KURIKULUM BERJENJANG & LEVEL MATERI
            // =========================================================================
            $mathSubject = Subject::where('name', 'LIKE', '%Matematika%')->first()
                ?? Subject::firstOrCreate(['code' => 'MTK-INT'], ['name' => 'Matematika Terpadu & Logika', 'order' => 1]);

            $indoSubject = Subject::where('name', 'LIKE', '%Indonesia%')->first()
                ?? Subject::firstOrCreate(['code' => 'IND-INT'], ['name' => 'Bahasa Indonesia & Literasi', 'order' => 2]);

            $scienceSubject = Subject::where('name', 'LIKE', '%Sains%')->orWhere('name', 'LIKE', '%IPA%')->first()
                ?? Subject::firstOrCreate(['code' => 'SCI-EXP'], ['name' => 'Sains Eksperimental & Alam', 'order' => 3]);

            $codingSubject = Subject::where('name', 'LIKE', '%Robot%')->orWhere('name', 'LIKE', '%Informatika%')->first()
                ?? Subject::firstOrCreate(['code' => 'ROB-COD'], ['name' => 'Robotika & Coding Logika', 'order' => 4]);

            $tahfidzSubject = Subject::where('name', 'LIKE', '%Agama%')->orWhere('name', 'LIKE', '%Tahfidz%')->first()
                ?? Subject::firstOrCreate(['code' => 'TAH-ISL'], ['name' => 'Tahfidz & Karakter Islami', 'order' => 5]);

            $grade1 = GradeLevel::where('level_number', 1)->first() ?? GradeLevel::first();
            $grade2 = GradeLevel::where('level_number', 2)->first() ?? $grade1;

            $topicDefinitions = [
                [
                    'subject' => $mathSubject,
                    'grade' => $grade1,
                    'name' => 'Operasi Bilangan Cacah & Berhitung Cepat',
                    'code' => 'MTK-BIL',
                    'desc' => 'Fondasi bilangan, perbandingan jumlah, dan logika berhitung cepat dasar.',
                    'levels' => [
                        [
                            'name' => 'Level 1: Dasar Membilang',
                            'code' => 'MTK-BIL-L1',
                            'rank' => 1,
                            'scope' => 'dasar',
                            'indicators' => 'Mampu membilang konkret 1-20 dan membandingkan kuantitas lebih banyak/sedikit.'
                        ],
                        [
                            'name' => 'Level 2: Penjumlahan & Pengurangan 1-100',
                            'code' => 'MTK-BIL-L2',
                            'rank' => 2,
                            'scope' => 'mudah',
                            'indicators' => 'Menghitung penjumlahan/pengurangan 1-100 tanpa menyimpan secara mandiri.'
                        ],
                        [
                            'name' => 'Level 3: Operasi Campuran & Soal Cerita',
                            'code' => 'MTK-BIL-L3',
                            'rank' => 3,
                            'scope' => 'menengah',
                            'indicators' => 'Memahami logika soal cerita kontekstual dan operasi hitung campur dasar.'
                        ],
                        [
                            'name' => 'Level 4: Mental Math & Problem Solving',
                            'code' => 'MTK-BIL-L4',
                            'rank' => 4,
                            'scope' => 'mahir',
                            'indicators' => 'Menyelesaikan teka-teki logika matematika dan hitung mental (Gasing) dengan cepat.'
                        ],
                    ]
                ],
                [
                    'subject' => $mathSubject,
                    'grade' => $grade1,
                    'name' => 'Geometri Spasial & Bentuk Bangun',
                    'code' => 'MTK-GEO',
                    'desc' => 'Pengenalan dimensi ruang, pola simetri, dan komposisi bentuk.',
                    'levels' => [
                        [
                            'name' => 'Level 1: Mengenal Bentuk 2D',
                            'code' => 'MTK-GEO-L1',
                            'rank' => 1,
                            'scope' => 'dasar',
                            'indicators' => 'Mengenali segitiga, lingkaran, persegi, persegi panjang di lingkungan.'
                        ],
                        [
                            'name' => 'Level 2: Jaring-Jaring Sederhana',
                            'code' => 'MTK-GEO-L2',
                            'rank' => 2,
                            'scope' => 'mudah',
                            'indicators' => 'Mengidentifikasi kubus, balok, dan merangkai balok pola.'
                        ],
                        [
                            'name' => 'Level 3: Pengukuran Keliling & Luas Sederhana',
                            'code' => 'MTK-GEO-L3',
                            'rank' => 3,
                            'scope' => 'menengah',
                            'indicators' => 'Mengukur keliling dan luas satuan tak baku dengan tepat.'
                        ],
                        [
                            'name' => 'Level 4: Konstruksi Bangun 3D Kreatif',
                            'code' => 'MTK-GEO-L4',
                            'rank' => 4,
                            'scope' => 'mahir',
                            'indicators' => 'Membangun miniatur bangunan arsitektur menggunakan media modul kubus.'
                        ],
                    ]
                ],
                [
                    'subject' => $indoSubject,
                    'grade' => $grade1,
                    'name' => 'Kesadaran Fonemik & Literasi Membaca',
                    'code' => 'IND-FON',
                    'desc' => 'Literasi membaca awal, pelafalan suku kata, dan pemahaman cerita visual.',
                    'levels' => [
                        [
                            'name' => 'Level 1: Fonik Bunyi Huruf',
                            'code' => 'IND-FON-L1',
                            'rank' => 1,
                            'scope' => 'dasar',
                            'indicators' => 'Mengenal bunyi abjad dan menggabungkan 2 suku kata terbuka (ba, ca, da).'
                        ],
                        [
                            'name' => 'Level 2: Membaca Kata Bertaut',
                            'code' => 'IND-FON-L2',
                            'rank' => 2,
                            'scope' => 'mudah',
                            'indicators' => 'Membaca kalimat pendek 3-4 kata dengan intonasi wajar dan lancar.'
                        ],
                        [
                            'name' => 'Level 3: Membaca Pemahaman Cerita',
                            'code' => 'IND-FON-L3',
                            'rank' => 3,
                            'scope' => 'menengah',
                            'indicators' => 'Menceritakan kembali tokoh, alur, dan amanat dari buku cerita bergambar.'
                        ],
                        [
                            'name' => 'Level 4: Literasi Kritis & Retelling Ekspresif',
                            'code' => 'IND-FON-L4',
                            'rank' => 4,
                            'scope' => 'mahir',
                            'indicators' => 'Membaca nyaring dengan intonasi dramatik serta menyusun ulasan cerita singkat.'
                        ],
                    ]
                ],
                [
                    'subject' => $scienceSubject,
                    'grade' => $grade2,
                    'name' => 'Eksplorasi Lingkungan Hidup & Ekosistem',
                    'code' => 'SCI-EKO',
                    'desc' => 'Pengamatan alam terbuka, siklus tanaman, dan percobaan mini laboratorium.',
                    'levels' => [
                        [
                            'name' => 'Level 1: Mengenal Bagian Tanaman',
                            'code' => 'SCI-EKO-L1',
                            'rank' => 1,
                            'scope' => 'dasar',
                            'indicators' => 'Menyebutkan akar, batang, daun, bunga dan fungsinya.'
                        ],
                        [
                            'name' => 'Level 2: Daur Hidup Makhluk Hidup',
                            'code' => 'SCI-EKO-L2',
                            'rank' => 2,
                            'scope' => 'mudah',
                            'indicators' => 'Mengurutkan metamorfosis kupu-kupu dan siklus kecambah kacang hijau.'
                        ],
                        [
                            'name' => 'Level 3: Percobaan Sains Mandiri',
                            'code' => 'SCI-EKO-L3',
                            'rank' => 3,
                            'scope' => 'menengah',
                            'indicators' => 'Melakukan uji kapilaritas air dan mencatat hipotesis sederhana di lembar jurnal.'
                        ],
                        [
                            'name' => 'Level 4: Mini Proyek Ekosistem Terarium',
                            'code' => 'SCI-EKO-L4',
                            'rank' => 4,
                            'scope' => 'mahir',
                            'indicators' => 'Membuat dan merawat ekosistem terarium tertutup serta mempresentasikan hasilnya.'
                        ],
                    ]
                ],
                [
                    'subject' => $codingSubject,
                    'grade' => $grade2,
                    'name' => 'Logika Algoritma & Visual Block Coding',
                    'code' => 'ROB-ALG',
                    'desc' => 'Pemikiran komputasional (Computational Thinking) melalui coding visual Scratch.',
                    'levels' => [
                        [
                            'name' => 'Level 1: Sekuensial & Perintah Gerak',
                            'code' => 'ROB-ALG-L1',
                            'rank' => 1,
                            'scope' => 'dasar',
                            'indicators' => 'Menyusun urutan balok maju, belok, lompat tanpa eror.'
                        ],
                        [
                            'name' => 'Level 2: Perulangan (Loops) & Percabangan',
                            'code' => 'ROB-ALG-L2',
                            'rank' => 2,
                            'scope' => 'mudah',
                            'indicators' => 'Menggunakan balok repeat dan if-touching-edge pada karakter game.'
                        ],
                        [
                            'name' => 'Level 3: Game Interaktif Mandiri',
                            'code' => 'ROB-ALG-L3',
                            'rank' => 3,
                            'scope' => 'menengah',
                            'indicators' => 'Merancang game tangkap apel berbatas waktu dan berskor di Scratch.'
                        ],
                        [
                            'name' => 'Level 4: Integrasi Sensor & Robot Fisik',
                            'code' => 'ROB-ALG-L4',
                            'rank' => 4,
                            'scope' => 'mahir',
                            'indicators' => 'Memprogram mikrokontroler robot line-follower sederhana.'
                        ],
                    ]
                ],
            ];

            $createdTopics = [];
            $createdTopicLevels = [];

            foreach ($topicDefinitions as $idx => $tDef) {
                $topic = SubjectTopic::updateOrCreate(
                    ['code' => $tDef['code']],
                    [
                        'subject_id' => $tDef['subject']->id,
                        'grade_level_id' => $tDef['grade']->id,
                        'name' => $tDef['name'],
                        'description' => $tDef['desc'],
                        'order' => $idx + 1,
                        'is_active' => true,
                    ]
                );
                $createdTopics[$tDef['code']] = $topic;

                foreach ($tDef['levels'] as $lDef) {
                    $level = TopicLevel::updateOrCreate(
                        ['subject_topic_id' => $topic->id, 'rank_order' => $lDef['rank']],
                        [
                            'name' => $lDef['name'],
                            'code' => $lDef['code'],
                            'teaching_scope' => $lDef['scope'],
                            'mastery_indicators' => $lDef['indicators'],
                            'is_active' => true,
                        ]
                    );
                    $createdTopicLevels[$lDef['code']] = $level;
                }
            }

            // =========================================================================
            // 4. LAYER 2: GURU & MATRIKS PROFILING KOMPETENSI MULTI-DIMENSI
            // =========================================================================
            $teacherData = [
                [
                    'name' => 'Ahmad Fauzi, S.Pd.',
                    'email' => 'fauzi.guru@habibieschool.sch.id',
                    'nip' => '199106122016021008',
                    'gender' => 'L',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '08123123102',
                    'branches' => [$branchDirgantara->id, $branchPusat->id],
                    'subjects' => [$mathSubject->id, $scienceSubject->id],
                    'grades' => [$grade1->id, $grade2->id],
                    'topic_level_codes' => ['MTK-BIL-L1', 'MTK-BIL-L2', 'MTK-BIL-L3', 'MTK-BIL-L4', 'SCI-EKO-L1', 'SCI-EKO-L2'],
                ],
                [
                    'name' => 'Nadia Permata, S.Pd.',
                    'email' => 'nadia.playground@habibieschool.sch.id',
                    'nip' => '199308252018032011',
                    'gender' => 'P',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '08123123103',
                    'branches' => [$branchDirgantara->id],
                    'subjects' => [$indoSubject->id, $tahfidzSubject->id],
                    'grades' => [$grade1->id],
                    'topic_level_codes' => ['IND-FON-L1', 'IND-FON-L2', 'IND-FON-L3'],
                ],
                [
                    'name' => 'Siti Rahmawati, M.Psi., Psikolog',
                    'email' => 'siti.psikolog@habibieschool.sch.id',
                    'nip' => '198705142013022007',
                    'gender' => 'P',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '08127890123',
                    'branches' => [$branchInklusi->id, $branchPusat->id],
                    'subjects' => [$indoSubject->id, $mathSubject->id],
                    'grades' => [$grade1->id, $grade2->id],
                    'topic_level_codes' => ['MTK-BIL-L1', 'IND-FON-L1', 'IND-FON-L2'],
                ],
                [
                    'name' => 'Farhan Hakim, M.Pd.',
                    'email' => 'farhan.coding@habibieschool.sch.id',
                    'nip' => '198804152012011005',
                    'gender' => 'L',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '081234567895',
                    'branches' => [$branchPusat->id, $branchDirgantara->id],
                    'subjects' => [$codingSubject->id, $scienceSubject->id],
                    'grades' => [$grade1->id, $grade2->id],
                    'topic_level_codes' => ['ROB-ALG-L1', 'ROB-ALG-L2', 'ROB-ALG-L3', 'ROB-ALG-L4', 'SCI-EKO-L3', 'SCI-EKO-L4'],
                ],
            ];

            $savedTeachers = [];
            foreach ($teacherData as $tRow) {
                $user = User::firstOrCreate(
                    ['email' => $tRow['email']],
                    [
                        'name' => $tRow['name'],
                        'password' => Hash::make('password'),
                    ]
                );
                $user->assignRole('Guru');

                $emp = Employee::firstOrCreate(
                    ['nip' => $tRow['nip']],
                    [
                        'user_id' => $user->id,
                        'name' => $tRow['name'],
                        'gender' => $tRow['gender'],
                        'type' => $tRow['type'],
                        'employment_status' => $tRow['employment_status'],
                        'phone' => $tRow['phone'],
                        'is_active' => true,
                    ]
                );

                // Sinkronisasi Multi-Cabang
                $emp->branches()->syncWithoutDetaching($tRow['branches']);

                // Sinkronisasi Multi-Mapel
                $emp->subjects()->syncWithoutDetaching($tRow['subjects']);

                // Sinkronisasi Multi-Jenjang
                $emp->gradeLevels()->syncWithoutDetaching($tRow['grades']);

                // Sinkronisasi Multi-Topic Levels
                $levelIds = [];
                foreach ($tRow['topic_level_codes'] as $lCode) {
                    if (isset($createdTopicLevels[$lCode])) {
                        $levelIds[$createdTopicLevels[$lCode]->id] = ['notes' => 'Kompetensi terverifikasi'];
                    }
                }
                $emp->topicLevels()->syncWithoutDetaching($levelIds);

                $savedTeachers[$tRow['name']] = $emp;
            }

            // =========================================================================
            // 5. LAYER 4: ASPEK PENGAMATAN DINAMIS (Trial Observation Aspects)
            // =========================================================================
            // Pastikan aspek default ter-seed
            TrialObservationAspect::getOrSeedDefaultAspects($branchDirgantara->id);
            TrialObservationAspect::getOrSeedDefaultAspects($branchPusat->id);

            // Tambahkan aspek dinamis bervariasi (opsi tanpa judul / judul null)
            TrialObservationAspect::firstOrCreate(
                ['code' => 'REG_EMOSI_MANDIRI'],
                [
                    'section' => 'playground',
                    'title' => null, // Judul opsional untuk menguji UI render direct buttons
                    'type' => 'option',
                    'options' => ['Mandiri', 'Butuh Bujukan', 'Reaktif', 'Menolak'],
                    'has_environment_matrix' => false,
                    'default_score' => 3,
                    'order_index' => 5,
                    'is_active' => true,
                ]
            );

            // =========================================================================
            // 6. LAYER 3 & 4: SKENARIO TRIAL CLASS & LEMBAR OBSERVASI LENGKAP
            // =========================================================================
            $teacherFauzi = $savedTeachers['Ahmad Fauzi, S.Pd.'] ?? Employee::first();
            $teacherNadia = $savedTeachers['Nadia Permata, S.Pd.'] ?? Employee::first();
            $teacherSiti = $savedTeachers['Siti Rahmawati, M.Psi., Psikolog'] ?? Employee::first();
            $teacherFarhan = $savedTeachers['Farhan Hakim, M.Pd.'] ?? Employee::first();

            // Skenario 1: Kenzo Al-Fatih (Sesi Terjadwal Mendatang)
            $trialKenzo = TrialClass::updateOrCreate(
                ['registration_number' => 'TC-202611-001'],
                [
                    'academic_year_id' => $academicYear->id,
                    'student_name' => 'Kenzo Al-Fatih',
                    'gender' => 'L',
                    'birth_date' => Carbon::parse('2020-04-12'),
                    'target_grade_level_id' => $grade1->id,
                    'learning_type' => 'reguler',
                    'parent_name' => 'Bapak Hendra Wijaya',
                    'parent_phone' => '081234567111',
                    'parent_email' => 'hendra.kenzo@gmail.com',
                    'child_interests_notes' => 'Sangat menyukai merakit lego, balok susun, dan menggambar mobil pemadam.',
                    'assigned_teacher_id' => $teacherFauzi->id,
                    'assigned_teacher_2_id' => $teacherNadia->id,
                    'scheduled_date' => Carbon::today()->addDays(2),
                    'scheduled_time_start' => '09:00:00',
                    'scheduled_time_end' => '10:30:00',
                    'session_type' => 'tatap_muka',
                    'status' => 'terjadwal',
                ]
            );

            // Skenario 2: Aisyah Zahira Khairunnisa (Selesai Diobservasi Lengkap & Rekomendasi Guru)
            $obsDataAisyah = [
                'school_status' => 'sekolah', // Opsi sekolah terpilih -> "Tidak Sekolah" dicoret
                'shadow_teacher' => false,    // Opsi shadow dicoret
                'summary_interests' => 'Memiliki ketertarikan tinggi pada sains alam, membaca buku ensiklopedia anak, dan puzzle logika.',
                'summary_academic' => 'Kemampuan membaca lancar, memahami alur cerita kompleks, dan berhitung penjumlahan hingga ratusan dengan cepat.',
                'summary_behavior' => 'Sangat kooperatif, cepat beradaptasi dengan teman baru di playground, regulasi emosi matang.',
                'aspects' => [
                    'Atensi / Fokus / Perhatian' => ['score' => 5, 'notes' => 'Fokus bertahan lebih dari 25 menit'],
                    'Kemandirian' => ['score' => 5, 'notes' => 'Mandiri melepas dan memakai sepatu'],
                    'Interaksi Sosial' => ['score' => 4, 'notes' => 'Ramah dan senang berbagi mainan'],
                    'Motorik Halus' => ['score' => 5, 'notes' => 'Genggaman pensil tripod dinamis sangat baik'],
                    'Respon Instruksi' => ['option' => 'Cepat Tanggap'],
                    'Regulasi Emosi' => ['option' => 'Mandiri'],
                ]
            ];

            $trialAisyah = TrialClass::updateOrCreate(
                ['registration_number' => 'TC-202611-002'],
                [
                    'academic_year_id' => $academicYear->id,
                    'student_name' => 'Aisyah Zahira Khairunnisa',
                    'gender' => 'P',
                    'birth_date' => Carbon::parse('2019-09-18'),
                    'target_grade_level_id' => $grade1->id,
                    'learning_type' => 'reguler',
                    'parent_name' => 'Ibu Dokter Rina Marlina',
                    'parent_phone' => '081234567222',
                    'parent_email' => 'dr.rina.aisyah@gmail.com',
                    'child_interests_notes' => 'Suka membaca cerita dongeng, eksperimen air, dan bermain peran dokter-dokteran.',
                    'assigned_teacher_id' => $teacherFauzi->id,
                    'assigned_teacher_2_id' => $teacherNadia->id,
                    'scheduled_date' => Carbon::today()->subDays(3),
                    'scheduled_time_start' => '08:30:00',
                    'scheduled_time_end' => '10:00:00',
                    'session_type' => 'tatap_muka',
                    'status' => 'selesai',
                    'teacher_feedback_notes' => 'Sangat direkomendasikan masuk kelas percepatan literasi atau kurikulum reguler unggulan.',
                    'observation_sheet_data' => $obsDataAisyah,
                ]
            );

            // Layer 3 Diagnostik Aisyah
            TrialClassDiagnostic::updateOrCreate(
                ['trial_class_id' => $trialAisyah->id, 'subject_topic_id' => $createdTopics['MTK-BIL']->id],
                [
                    'subject_id' => $mathSubject->id,
                    'current_grade_level_id' => $grade1->id,
                    'recommended_grade_level_id' => $grade2->id,
                    'current_topic_level_id' => $createdTopicLevels['MTK-BIL-L2']->id,
                    'recommended_topic_level_id' => $createdTopicLevels['MTK-BIL-L3']->id,
                    'diagnostic_score' => 92,
                    'observer_notes' => 'Penguasaan penjumlahan 1-100 tuntas, siap masuk logika operasi campuran Level 3.',
                ]
            );

            TrialClassDiagnostic::updateOrCreate(
                ['trial_class_id' => $trialAisyah->id, 'subject_topic_id' => $createdTopics['IND-FON']->id],
                [
                    'subject_id' => $indoSubject->id,
                    'current_grade_level_id' => $grade1->id,
                    'recommended_grade_level_id' => $grade1->id,
                    'current_topic_level_id' => $createdTopicLevels['IND-FON-L3']->id,
                    'recommended_topic_level_id' => $createdTopicLevels['IND-FON-L4']->id,
                    'diagnostic_score' => 95,
                    'observer_notes' => 'Membaca pemahaman sangat lancar dan ekspresif.',
                ]
            );

            // Layer 3 Rekomendasi Guru Aisyah
            TrialClassTeacherRecommendation::updateOrCreate(
                ['trial_class_id' => $trialAisyah->id, 'employee_id' => $teacherFauzi->id],
                [
                    'subject_id' => $mathSubject->id,
                    'match_score' => 96,
                    'match_reasons' => ['Cabang sesuai (Dirgantara)', 'Spesialisasi Matematika Level 3-4', 'Jadwal kosong'],
                    'is_selected' => true,
                    'notes' => 'Kandidat utama wali kelas dan guru pendamping.',
                ]
            );

            TrialClassTeacherRecommendation::updateOrCreate(
                ['trial_class_id' => $trialAisyah->id, 'employee_id' => $teacherNadia->id],
                [
                    'subject_id' => $indoSubject->id,
                    'match_score' => 90,
                    'match_reasons' => ['Cabang sesuai', 'Spesialisasi Literasi Bahasa', 'Guru Playground Terpilih'],
                    'is_selected' => true,
                    'notes' => 'Pendamping playground dan literasi.',
                ]
            );

            // Skenario 3: Muhammad Rayyan Pratama (Siswa Inklusi / ADHD Terarah)
            $obsDataRayyan = [
                'school_status' => 'tidak_sekolah', // Opsi tidak sekolah terpilih -> "Sekolah" dicoret
                'shadow_teacher' => true,           // Butuh Shadow Teacher terpilih
                'summary_interests' => 'Tertarik pada suara beritme, roda berputar, dan aktivitas fisik luar ruangan.',
                'summary_academic' => 'Mengenal huruf visual dan angka 1-10 bila dibantu alat peraga taktil bertekstur.',
                'summary_behavior' => 'Cenderung berpindah aktivitas setiap 5-7 menit (kinestetik tinggi). Memerlukan instruksi 1 langkah dan reinforcement positif.',
                'aspects' => [
                    'Atensi / Fokus / Perhatian' => ['score' => 2, 'notes' => 'Perlu bantuan pengalihan fokus kembali ke meja'],
                    'Kemandirian' => ['score' => 3, 'notes' => 'Mampu makan sendiri jika diberi aba-aba'],
                    'Interaksi Sosial' => ['score' => 3, 'notes' => 'Bermain paralel di samping teman'],
                    'Motorik Halus' => ['score' => 3, 'notes' => 'Memegang krayon dengan genggaman palmar'],
                    'Respon Instruksi' => ['option' => 'Butuh Gestur'],
                    'Regulasi Emosi' => ['option' => 'Butuh Bujukan'],
                ]
            ];

            $trialRayyan = TrialClass::updateOrCreate(
                ['registration_number' => 'TC-202611-003'],
                [
                    'academic_year_id' => $academicYear->id,
                    'student_name' => 'Muhammad Rayyan Pratama',
                    'gender' => 'L',
                    'birth_date' => Carbon::parse('2019-11-05'),
                    'target_grade_level_id' => $grade1->id,
                    'learning_type' => 'homeschooling',
                    'parent_name' => 'Bapak Bagus Pratama',
                    'parent_phone' => '081234567333',
                    'parent_email' => 'bagus.pratama@gmail.com',
                    'child_interests_notes' => 'Aktif bergerak, menyukai benda beroda dan puzzle mekanik.',
                    'assigned_teacher_id' => $teacherSiti->id,
                    'assigned_teacher_2_id' => $teacherNadia->id,
                    'scheduled_date' => Carbon::today()->subDays(5),
                    'scheduled_time_start' => '10:00:00',
                    'scheduled_time_end' => '11:30:00',
                    'session_type' => 'tatap_muka',
                    'status' => 'selesai',
                    'teacher_feedback_notes' => 'Direkomendasikan program IEP mandiri dengan pendampingan Shadow Teacher 3 hari/minggu.',
                    'observation_sheet_data' => $obsDataRayyan,
                ]
            );

            // Layer 3 Diagnostik Rayyan
            TrialClassDiagnostic::updateOrCreate(
                ['trial_class_id' => $trialRayyan->id, 'subject_topic_id' => $createdTopics['MTK-BIL']->id],
                [
                    'subject_id' => $mathSubject->id,
                    'current_grade_level_id' => $grade1->id,
                    'recommended_grade_level_id' => $grade1->id,
                    'current_topic_level_id' => $createdTopicLevels['MTK-BIL-L1']->id,
                    'recommended_topic_level_id' => $createdTopicLevels['MTK-BIL-L1']->id,
                    'diagnostic_score' => 68,
                    'observer_notes' => 'Fondasi membilang konkret 1-10 stabil dengan media kelereng.',
                ]
            );

            TrialClassTeacherRecommendation::updateOrCreate(
                ['trial_class_id' => $trialRayyan->id, 'employee_id' => $teacherSiti->id],
                [
                    'subject_id' => $indoSubject->id,
                    'match_score' => 98,
                    'match_reasons' => ['Keahlian Shadow Teacher & ABK Terapi', 'Spesialis IEP', 'Latar Belakang Psikologi'],
                    'is_selected' => true,
                    'notes' => 'Sangat cocok untuk pendampingan regulasi atensi Rayyan.',
                ]
            );

            // Skenario 4: Safira Nadhifa Azzahra (Tahap Surat Penawaran Biaya Resmi - Deal Cicilan 3x)
            $obsDataSafira = [
                'school_status' => 'sekolah',
                'shadow_teacher' => false,
                'summary_interests' => 'Menyukai seni melukis, eksperimen warna, dan bercerita.',
                'summary_academic' => 'Daya tangkap cepat, motorik halus sangat rapi.',
                'summary_behavior' => 'Santun, mandiri, dan cepat berteman.',
                'aspects' => [
                    'Atensi / Fokus / Perhatian' => ['score' => 5],
                    'Kemandirian' => ['score' => 4],
                    'Interaksi Sosial' => ['score' => 5],
                    'Motorik Halus' => ['score' => 5],
                    'Respon Instruksi' => ['option' => 'Cepat Tanggap'],
                    'Regulasi Emosi' => ['option' => 'Mandiri'],
                ]
            ];

            $trialSafira = TrialClass::updateOrCreate(
                ['registration_number' => 'TC-202611-004'],
                [
                    'academic_year_id' => $academicYear->id,
                    'student_name' => 'Safira Nadhifa Azzahra',
                    'gender' => 'P',
                    'birth_date' => Carbon::parse('2019-07-22'),
                    'target_grade_level_id' => $grade1->id,
                    'learning_type' => 'reguler',
                    'parent_name' => 'Bapak Ir. Danang Kusuma',
                    'parent_phone' => '081234567444',
                    'parent_email' => 'danang.safira@gmail.com',
                    'child_interests_notes' => 'Seni lukis, mewarnai, dan membaca buku cerita hewan.',
                    'assigned_teacher_id' => $teacherFauzi->id,
                    'assigned_teacher_2_id' => $teacherNadia->id,
                    'scheduled_date' => Carbon::today()->subDays(7),
                    'scheduled_time_start' => '09:00:00',
                    'scheduled_time_end' => '10:30:00',
                    'session_type' => 'tatap_muka',
                    'status' => 'selesai',
                    'teacher_feedback_notes' => 'Direkomendasikan langsung menerima surat penawaran biaya pendidikan resmi.',
                    'observation_sheet_data' => $obsDataSafira,
                ]
            );

            // Buat Surat Penawaran Biaya (TrialClassOffer) untuk Safira
            $customFeeItemsSafira = [
                ['name' => 'Uang Pangkal / Pendaftaran', 'amount' => 12000000, 'category' => 'admission'],
                ['name' => 'Paket Modul Kurikulum & Buku Ajar', 'amount' => 1500000, 'category' => 'books'],
                ['name' => 'Seragam Sekolah 3 Setel', 'amount' => 1200000, 'category' => 'uniform'],
            ];

            $installmentDetailsSafira = [
                ['term' => 1, 'amount' => 5000000, 'due_date' => Carbon::today()->addDays(5)->format('Y-m-d'), 'status' => 'unpaid', 'notes' => 'Termin 1 (DP Konfirmasi)'],
                ['term' => 2, 'amount' => 5000000, 'due_date' => Carbon::today()->addMonths(1)->format('Y-m-d'), 'status' => 'unpaid', 'notes' => 'Termin 2'],
                ['term' => 3, 'amount' => 4700000, 'due_date' => Carbon::today()->addMonths(2)->format('Y-m-d'), 'status' => 'unpaid', 'notes' => 'Termin 3 Pelunasan'],
            ];

            TrialClassOffer::updateOrCreate(
                ['offer_number' => 'SPB/2026/XI/008'],
                [
                    'trial_class_id' => $trialSafira->id,
                    'issue_date' => Carbon::today()->subDays(2),
                    'valid_until' => Carbon::today()->addDays(12),
                    'standard_entrance_fee' => 12000000,
                    'standard_monthly_spp' => 1250000,
                    'standard_uniform_book_fee' => 2700000,
                    'custom_fee_items' => $customFeeItemsSafira,
                    'negotiated_entrance_fee' => 12000000,
                    'negotiated_monthly_spp' => 1250000,
                    'discount_amount' => 0,
                    'payment_scheme' => 'cicilan_3x',
                    'installment_count' => 3,
                    'down_payment' => 5000000,
                    'installment_details' => $installmentDetailsSafira,
                    'negotiation_status' => 'deal',
                    'deal_date' => Carbon::today()->subDay(),
                    'negotiation_notes' => 'Orang tua menyepakati skema cicilan 3 termin untuk uang pangkal.',
                ]
            );

            // Skenario 5: Bilal Arkananta (Selesai Deal, Diubah Menjadi Siswa Aktif)
            $obsDataBilal = [
                'school_status' => 'sekolah',
                'shadow_teacher' => false,
                'summary_interests' => 'Sangat menggemari mobil-mobilan, lego, dan permainan tebak angka.',
                'summary_academic' => 'Daya nalar visual kuat, mampu mengenali pola angka dengan cepat.',
                'summary_behavior' => 'Mandiri, ceria, dan aktif berinteraksi dengan guru pendamping.',
                'aspects' => [
                    'Atensi / Fokus / Perhatian' => ['score' => 4],
                    'Kemandirian' => ['score' => 5],
                    'Interaksi Sosial' => ['score' => 5],
                    'Motorik Halus' => ['score' => 4],
                    'Respon Instruksi' => ['option' => 'Cepat Tanggap'],
                    'Regulasi Emosi' => ['option' => 'Mandiri'],
                ],
            ];

            $trialBilal = TrialClass::updateOrCreate(
                ['registration_number' => 'TC-202611-005'],
                [
                    'academic_year_id' => $academicYear->id,
                    'student_name' => 'Bilal Arkananta Wijaya',
                    'gender' => 'L',
                    'birth_date' => Carbon::parse('2019-05-15'),
                    'target_grade_level_id' => $grade1->id,
                    'learning_type' => 'reguler',
                    'parent_name' => 'Drs. Wahyu Hidayat',
                    'parent_phone' => '081234567555',
                    'parent_email' => 'wahyu.bilal@gmail.com',
                    'child_interests_notes' => 'Suka bongkar pasang lego, robotik dasar, dan bermain di playground.',
                    'assigned_teacher_id' => $teacherFauzi->id,
                    'assigned_teacher_2_id' => $teacherNadia->id,
                    'scheduled_date' => Carbon::today()->subMonths(2),
                    'scheduled_time_start' => '09:00:00',
                    'scheduled_time_end' => '10:30:00',
                    'session_type' => 'tatap_muka',
                    'status' => 'selesai',
                    'teacher_feedback_notes' => 'Anak menunjukkan kemandirian dan kesiapan belajar mandiri yang sangat baik.',
                    'observation_sheet_data' => $obsDataBilal,
                ]
            );

            // Diagnostik Awal Bilal saat Trial
            TrialClassDiagnostic::updateOrCreate(
                ['trial_class_id' => $trialBilal->id, 'subject_topic_id' => $createdTopics['MTK-BIL']->id],
                [
                    'subject_id' => $mathSubject->id,
                    'current_grade_level_id' => $grade1->id,
                    'recommended_grade_level_id' => $grade1->id,
                    'current_topic_level_id' => $createdTopicLevels['MTK-BIL-L1']->id,
                    'recommended_topic_level_id' => $createdTopicLevels['MTK-BIL-L2']->id,
                    'diagnostic_score' => 94,
                    'observer_notes' => 'Baseline membilang 1-20 tuntas, siap melanjutkan penjumlahan 1-100.',
                ]
            );

            TrialClassDiagnostic::updateOrCreate(
                ['trial_class_id' => $trialBilal->id, 'subject_topic_id' => $createdTopics['IND-FON']->id],
                [
                    'subject_id' => $indoSubject->id,
                    'current_grade_level_id' => $grade1->id,
                    'recommended_grade_level_id' => $grade1->id,
                    'current_topic_level_id' => $createdTopicLevels['IND-FON-L1']->id,
                    'recommended_topic_level_id' => $createdTopicLevels['IND-FON-L2']->id,
                    'diagnostic_score' => 90,
                    'observer_notes' => 'Fonik huruf dasar sangat lancar.',
                ]
            );

            TrialClassTeacherRecommendation::updateOrCreate(
                ['trial_class_id' => $trialBilal->id, 'employee_id' => $teacherFauzi->id],
                [
                    'subject_id' => $mathSubject->id,
                    'match_score' => 98,
                    'match_reasons' => ['Kecocokan Matematika Logika', 'Cabang Dirgantara'],
                    'is_selected' => true,
                    'notes' => 'Guru pendamping utama.',
                ]
            );

            $studentBilal = Student::updateOrCreate(
                ['nisn' => '0192837465'],
                [
                    'school_branch_id' => $branchDirgantara->id,
                    'user_id' => $adminUser->id,
                    'nis' => '202601008',
                    'nik' => '1471011508190005',
                    'name' => 'Bilal Arkananta Wijaya',
                    'gender' => 'L',
                    'birth_place' => 'Pekanbaru',
                    'birth_date' => Carbon::parse('2019-05-15'),
                    'religion' => 'Islam',
                    'address' => 'Jl. Paus No. 18, Pekanbaru',
                    'father_name' => 'Drs. Wahyu Hidayat',
                    'father_phone' => '081234567555',
                    'status' => 'aktif',
                    'learning_type' => 'reguler',
                    'admission_date' => Carbon::today()->subMonths(2)->addDays(3),
                ]
            );

            // Hubungkan Offer Deal ke Student Bilal
            TrialClassOffer::updateOrCreate(
                ['offer_number' => 'SPB/2026/09/001'],
                [
                    'trial_class_id' => $trialBilal->id,
                    'issue_date' => Carbon::today()->subMonths(2)->addDays(1),
                    'valid_until' => Carbon::today()->subMonths(2)->addDays(15),
                    'standard_entrance_fee' => 12000000,
                    'standard_monthly_spp' => 1250000,
                    'standard_uniform_book_fee' => 2500000,
                    'negotiated_entrance_fee' => 12000000,
                    'negotiated_monthly_spp' => 1250000,
                    'payment_scheme' => 'lunas_tunai',
                    'installment_count' => 1,
                    'down_payment' => 12000000,
                    'negotiation_status' => 'deal',
                    'deal_date' => Carbon::today()->subMonths(2)->addDays(2),
                    'converted_student_id' => $studentBilal->id,
                    'negotiation_notes' => 'Pembayaran lunas uang pangkal dan konversi ke siswa aktif.',
                ]
            );

            // =========================================================================
            // 7. LAYER 5: PELACAKAN CAPAIAN BELAJAR MANDIRI (Student Level Progress)
            // =========================================================================
            // Progres level untuk Bilal Arkananta
            $progressRecords = [
                [
                    'topic_code' => 'MTK-BIL',
                    'level_code' => 'MTK-BIL-L1',
                    'status' => 'tuntas',
                    'score' => 96,
                    'started_at' => Carbon::today()->subMonths(2),
                    'completed_at' => Carbon::today()->subMonth(),
                    'notes' => 'Sangat menguasai konsep dasar membilang.',
                ],
                [
                    'topic_code' => 'MTK-BIL',
                    'level_code' => 'MTK-BIL-L2',
                    'status' => 'tuntas',
                    'score' => 88,
                    'started_at' => Carbon::today()->subMonth(),
                    'completed_at' => Carbon::today()->subDays(5),
                    'notes' => 'Penjumlahan 1-100 mandiri tanpa alat bantu hitung.',
                ],
                [
                    'topic_code' => 'MTK-BIL',
                    'level_code' => 'MTK-BIL-L3',
                    'status' => 'sedang_belajar',
                    'score' => 74,
                    'started_at' => Carbon::today()->subDays(4),
                    'completed_at' => null,
                    'notes' => 'Sedang berlatih soal cerita matematika kontekstual.',
                ],
                [
                    'topic_code' => 'IND-FON',
                    'level_code' => 'IND-FON-L1',
                    'status' => 'tuntas',
                    'score' => 92,
                    'started_at' => Carbon::today()->subMonths(2),
                    'completed_at' => Carbon::today()->subMonths(1),
                    'notes' => 'Bunyi fonik huruf tuntas.',
                ],
                [
                    'topic_code' => 'IND-FON',
                    'level_code' => 'IND-FON-L2',
                    'status' => 'sedang_belajar',
                    'score' => 80,
                    'started_at' => Carbon::today()->subMonth(),
                    'completed_at' => null,
                    'notes' => 'Latihan membaca buku fabel singkat 3 halaman.',
                ],
                [
                    'topic_code' => 'ROB-ALG',
                    'level_code' => 'ROB-ALG-L1',
                    'status' => 'tuntas',
                    'score' => 90,
                    'started_at' => Carbon::today()->subMonths(1),
                    'completed_at' => Carbon::today()->subDays(10),
                    'notes' => 'Mampu menyusun urutan navigasi balok Scratch dasar.',
                ],
            ];

            foreach ($progressRecords as $pRow) {
                if (isset($createdTopics[$pRow['topic_code']]) && isset($createdTopicLevels[$pRow['level_code']])) {
                    StudentLevelProgress::updateOrCreate(
                        [
                            'student_id' => $studentBilal->id,
                            'subject_topic_id' => $createdTopics[$pRow['topic_code']]->id,
                            'topic_level_id' => $createdTopicLevels[$pRow['level_code']]->id,
                        ],
                        [
                            'subject_id' => $createdTopics[$pRow['topic_code']]->subject_id,
                            'grade_level_id' => $grade1->id,
                            'employee_id' => $teacherFauzi->id,
                            'academic_year_id' => $academicYear->id,
                            'status' => $pRow['status'],
                            'mastery_score' => $pRow['score'],
                            'started_at' => $pRow['started_at'],
                            'completed_at' => $pRow['completed_at'],
                            'teacher_notes' => $pRow['notes'],
                        ]
                    );
                }
            }

            // =========================================================================
            // 8. DATA TRANSAKSI KAS & KUITANSI KEUANGAN
            // =========================================================================
            $cashBsi = CashAccount::firstOrCreate(
                ['account_number' => '7112233445'],
                [
                    'name' => 'BSI Rekening Operasional Pusat',
                    'type' => 'bank',
                    'bank_name' => 'Bank Syariah Indonesia',
                    'account_holder' => 'Yayasan Habibie Bina Insani',
                    'initial_balance' => 50000000,
                    'current_balance' => 67500000,
                    'is_active' => true,
                ]
            );

            $cashTunai = CashAccount::firstOrCreate(
                ['name' => 'Kas Kecil Bendahara Dirgantara'],
                [
                    'type' => 'tunai',
                    'initial_balance' => 5000000,
                    'current_balance' => 8500000,
                    'is_active' => true,
                ]
            );

            // Buat Invoice Tagihan Siswa untuk Bilal
            $invBilal = StudentInvoice::updateOrCreate(
                ['invoice_number' => 'INV/2026/11/008'],
                [
                    'student_id' => $studentBilal->id,
                    'academic_year_id' => $academicYear->id,
                    'cash_account_id' => $cashBsi->id,
                    'title' => 'SPP Pendidikan Bulan November 2026 & Modul Siswa',
                    'period' => '2026-11',
                    'total_amount' => 1500000,
                    'paid_amount' => 1500000,
                    'remaining_amount' => 0,
                    'status' => 'lunas',
                    'invoice_date' => Carbon::today()->subDays(5),
                    'due_date' => Carbon::today()->addDays(5),
                ]
            );

            $payBilal = StudentPayment::updateOrCreate(
                ['payment_number' => 'KWT/2026/11/008'],
                [
                    'student_invoice_id' => $invBilal->id,
                    'student_id' => $studentBilal->id,
                    'amount' => 1500000,
                    'payment_date' => Carbon::today()->subDays(2),
                    'payment_method' => 'transfer_bank',
                    'recorded_by' => $adminUser->id,
                    'notes' => 'Pembayaran SPP dan modul telah terverifikasi via BSI.',
                ]
            );

            // Transaksi Arus Kas Masuk & Keluar
            CashTransaction::updateOrCreate(
                ['transaction_number' => 'TX-IN-202611-001'],
                [
                    'cash_account_id' => $cashBsi->id,
                    'type' => 'in',
                    'source_type' => 'student_billing',
                    'student_payment_id' => $payBilal->id,
                    'amount' => 1500000,
                    'payment_method' => 'transfer_bank',
                    'recipient_or_payer' => 'Drs. Wahyu Hidayat',
                    'reference_number' => 'INV/2026/11/008',
                    'transaction_date' => Carbon::today()->subDays(2),
                    'description' => 'Penerimaan SPP November Bilal Arkananta (INV/2026/11/008)',
                    'recorded_by' => $adminUser->id,
                ]
            );

            CashTransaction::updateOrCreate(
                ['transaction_number' => 'TX-OUT-202611-002'],
                [
                    'cash_account_id' => $cashTunai->id,
                    'type' => 'out',
                    'source_type' => 'operational',
                    'amount' => 450000,
                    'payment_method' => 'tunai',
                    'recipient_or_payer' => 'Toko Buku & Alat Peraga Edukasi',
                    'reference_number' => 'NOTA-78891',
                    'transaction_date' => Carbon::today()->subDay(),
                    'description' => 'Pembelian media peraga sensorial dan lembar observasi fisik trial class',
                    'recorded_by' => $adminUser->id,
                ]
            );

            $this->command->info('Rich Varied Dummy Data successfully seeded!');
        });
    }
}
