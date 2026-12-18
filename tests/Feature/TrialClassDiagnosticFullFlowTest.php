<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectCategory;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use App\Models\User;
use App\Services\TeacherCompetencyService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrialClassDiagnosticFullFlowTest extends TestCase
{
    use RefreshDatabase;

    private User $adminUser;
    private SchoolBranch $branch;
    private TeacherCompetencyService $competencyService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->branch = SchoolBranch::firstOrCreate(
            ['code' => 'BDG-HIS'],
            ['name' => 'Habibie Islamic School Bandung', 'type' => 'cabang']
        );

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        $this->competencyService = new TeacherCompetencyService();
    }

    /**
     * Skenario End-to-End Lengkap Layer 3:
     * 1. Struktur Kurikulum:
     *    - Kelas 10 SMP
     *    - Matematika (Materi: Bilangan -> Level Mudah, Level Sedang)
     *    - Bahasa Indonesia (Materi: Membaca -> Level Mudah, Level Sedang)
     * 2. Profiling Guru:
     *    - Guru Ahmad: Matematika 10 SMP (Level Sedang)
     *    - Guru Budi: Matematika 10 SMP (Level Mudah)
     *    - Guru Citra: Bahasa Indonesia 10 SMP (Level Sedang)
     * 3. Skenario Calon Siswa Trial Class:
     *    - Siswa diobservasi saat trial class:
     *      - Matematika: Level saat ini Mudah, cocok belajar di Level Sedang.
     *      - Bahasa Indonesia: Level saat ini Mudah, cocok belajar di Level Sedang.
     *    - Rekomendasi Multi-Guru otomatis terbuat dengan skor kecocokan:
     *      - Guru Ahmad & Guru Citra mendapatkan skor tertinggi 100% (perfect match).
     *    - Penetapan Guru: Admin memilih Guru Ahmad sebagai pembina utama siswa.
     */
    public function test_full_trial_class_diagnostic_observation_and_multi_teacher_recommendation_flow(): void
    {
        // 1. Setup Tingkatan & Mapel
        $grade10 = GradeLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Kelas 10 SMP',
            'code' => '10SMP',
            'level_number' => 10,
            'order_index' => 1,
            'is_active' => true,
        ]);

        $catUmum = SubjectCategory::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Pelajaran Umum',
            'code' => 'UMUM',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $mapelMatematika = Subject::create([
            'school_branch_id' => $this->branch->id,
            'subject_category_id' => $catUmum->id,
            'name' => 'Matematika',
            'code' => 'MTK',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $mapelBahasaIndonesia = Subject::create([
            'school_branch_id' => $this->branch->id,
            'subject_category_id' => $catUmum->id,
            'name' => 'Bahasa Indonesia',
            'code' => 'BIN',
            'order_index' => 2,
            'is_active' => true,
        ]);

        // Materi Matematika: Bilangan
        $topicBilangan = SubjectTopic::create([
            'subject_id' => $mapelMatematika->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Bilangan Real',
            'code' => 'BIL',
            'order_index' => 1,
            'is_active' => true,
        ]);
        $mtkLevelMudah = TopicLevel::create([
            'subject_topic_id' => $topicBilangan->id,
            'name' => 'Level Mudah',
            'code' => 'MTK-EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Operasi Dasar',
            'is_active' => true,
        ]);
        $mtkLevelSedang = TopicLevel::create([
            'subject_topic_id' => $topicBilangan->id,
            'name' => 'Level Sedang',
            'code' => 'MTK-MED',
            'rank_order' => 2,
            'teaching_scope' => 'Pecahan Desimal',
            'is_active' => true,
        ]);

        // Materi Bahasa Indonesia: Membaca
        $topicMembaca = SubjectTopic::create([
            'subject_id' => $mapelBahasaIndonesia->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Membaca Pemahaman',
            'code' => 'BACA',
            'order_index' => 1,
            'is_active' => true,
        ]);
        $binLevelMudah = TopicLevel::create([
            'subject_topic_id' => $topicMembaca->id,
            'name' => 'Level Mudah',
            'code' => 'BIN-EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Membaca Kalimat Pendek',
            'is_active' => true,
        ]);
        $binLevelSedang = TopicLevel::create([
            'subject_topic_id' => $topicMembaca->id,
            'name' => 'Level Sedang',
            'code' => 'BIN-MED',
            'rank_order' => 2,
            'teaching_scope' => 'Memahami Ide Pokok Paragraf',
            'is_active' => true,
        ]);

        // 2. Setup Guru
        $guruAhmad = Employee::create([
            'nip' => 'GUR-AHMAD',
            'name' => 'Ustadz Ahmad',
            'gender' => 'L',
            'type' => 'guru',
            'teaching_styles' => ['Visual', 'Sabar & Bertahap'],
            'is_active' => true,
        ]);
        $guruAhmad->branches()->attach($this->branch->id, ['is_primary' => true]);
        $this->competencyService->syncCompetencies($guruAhmad, [
            'subject_ids' => [$mapelMatematika->id],
            'grade_level_ids' => [$grade10->id],
            'topic_level_ids' => [$mtkLevelSedang->id],
        ]);

        $guruBudi = Employee::create([
            'nip' => 'GUR-BUDI',
            'name' => 'Ustadz Budi',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $guruBudi->branches()->attach($this->branch->id, ['is_primary' => true]);
        $this->competencyService->syncCompetencies($guruBudi, [
            'subject_ids' => [$mapelMatematika->id],
            'grade_level_ids' => [$grade10->id],
            'topic_level_ids' => [$mtkLevelMudah->id],
        ]);

        $guruCitra = Employee::create([
            'nip' => 'GUR-CITRA',
            'name' => 'Ustadzah Citra',
            'gender' => 'P',
            'type' => 'guru',
            'teaching_styles' => ['Diskusi', 'Interaktif'],
            'is_active' => true,
        ]);
        $guruCitra->branches()->attach($this->branch->id, ['is_primary' => true]);
        $this->competencyService->syncCompetencies($guruCitra, [
            'subject_ids' => [$mapelBahasaIndonesia->id],
            'grade_level_ids' => [$grade10->id],
            'topic_level_ids' => [$binLevelSedang->id],
        ]);

        // 3. Siswa Calon Pendaftar Trial Class
        $trialClass = TrialClass::create([
            'registration_number' => 'TC-2026-BDG-001',
            'student_name' => 'Zaid bin Tsabit',
            'gender' => 'L',
            'parent_name' => 'Tsabit',
            'parent_phone' => '081399887766',
            'target_grade_level_id' => $grade10->id,
            'status' => 'terjadwal',
        ]);

        // 4. Input Hasil Observasi Diagnostik via HTTP POST
        $postDiagnosticResponse = $this->post(route('trial-classes.diagnostics.store', $trialClass->id), [
            'diagnostics' => [
                // Matematika: Saat ini Level Mudah, cocok belajar di Level Sedang
                [
                    'subject_id' => $mapelMatematika->id,
                    'current_grade_level_id' => $grade10->id,
                    'recommended_grade_level_id' => $grade10->id,
                    'subject_topic_id' => $topicBilangan->id,
                    'current_topic_level_id' => $mtkLevelMudah->id,
                    'recommended_topic_level_id' => $mtkLevelSedang->id,
                    'diagnostic_score' => 85.0,
                    'observer_notes' => 'Logika berhitung cepat, siap pecahan desimal',
                ],
                // Bahasa Indonesia: Saat ini Level Mudah, cocok belajar di Level Sedang
                [
                    'subject_id' => $mapelBahasaIndonesia->id,
                    'current_grade_level_id' => $grade10->id,
                    'recommended_grade_level_id' => $grade10->id,
                    'subject_topic_id' => $topicMembaca->id,
                    'current_topic_level_id' => $binLevelMudah->id,
                    'recommended_topic_level_id' => $binLevelSedang->id,
                    'diagnostic_score' => 90.0,
                    'observer_notes' => 'Membaca lancar dan pemahaman konteks sangat baik',
                ],
            ],
        ]);

        $postDiagnosticResponse->assertRedirect();
        $postDiagnosticResponse->assertSessionHas('success');

        // Status trial class otomatis berubah ke 'selesai'
        $this->assertEquals('selesai', $trialClass->fresh()->status);

        // Verifikasi diagnostik tersimpan
        $this->assertCount(2, $trialClass->diagnostics);

        // Verifikasi rekomendasi guru
        $recommendations = $trialClass->teacherRecommendations;
        $this->assertGreaterThanOrEqual(2, $recommendations->count());

        // Guru Ahmad mendapatkan match 100% untuk Matematika Level Sedang
        $recAhmad = $recommendations->firstWhere('employee_id', $guruAhmad->id);
        $this->assertNotNull($recAhmad);
        $this->assertEquals(100, $recAhmad->match_score);

        // Guru Citra mendapatkan match 100% untuk Bahasa Indonesia Level Sedang
        $recCitra = $recommendations->firstWhere('employee_id', $guruCitra->id);
        $this->assertNotNull($recCitra);
        $this->assertEquals(100, $recCitra->match_score);

        // Guru Budi (yang hanya memegang Level Mudah) hanya mendapat skor 65% karena tidak cocok dengan level rekomendasi (Level Sedang)
        $recBudi = $recommendations->firstWhere('employee_id', $guruBudi->id);
        $this->assertNotNull($recBudi);
        $this->assertEquals(65, $recBudi->match_score);

        // 5. Penetapan Guru Terpilih via HTTP POST
        $selectTeacherResponse = $this->post(route('trial-classes.select-teacher', $trialClass->id), [
            'employee_id' => $guruAhmad->id,
            'subject_id' => $mapelMatematika->id,
        ]);
        $selectTeacherResponse->assertRedirect();
        $selectTeacherResponse->assertSessionHas('success');

        $this->assertEquals($guruAhmad->id, $trialClass->fresh()->assigned_teacher_id);
    }
}

