<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Student;
use App\Models\Subject;
use App\Models\SubjectCategory;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use App\Models\TrialClassDiagnostic;
use App\Models\User;
use App\Services\StudentMasteryProgressService;
use App\Services\TeacherCompetencyService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentMasteryProgressFullFlowTest extends TestCase
{
    use RefreshDatabase;

    private User $adminUser;
    private SchoolBranch $branch;
    private StudentMasteryProgressService $masteryService;
    private TeacherCompetencyService $competencyService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->branch = SchoolBranch::firstOrCreate(
            ['code' => 'HIS-BDG-L4'],
            ['name' => 'Habibie Islamic School Bandung', 'type' => 'cabang']
        );

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        $this->masteryService = new StudentMasteryProgressService();
        $this->competencyService = new TeacherCompetencyService();
    }

    /**
     * Skenario Penuh 4-Layer Terintegrasi:
     * - Layer 1: Struktur kurikulum berjenjang 10 SMP -> MTK -> Bilangan -> Level Mudah, Level Sedang
     * - Layer 2: Profiling Guru Ahmad (menguasai MTK 10 SMP Level Sedang)
     * - Layer 3: Siswa diobservasi saat Trial Class (Level saat ini Mudah, rekomendasi belajar Sedang, Guru Ahmad terpilih)
     * - Layer 4: Konversi ke Siswa Resmi, Inisialisasi Baseline, Pembelajaran Aktif, Evaluasi Guru, dan Progress Report
     */
    public function test_full_student_mastery_learning_progress_flow(): void
    {
        // 1. Layer 1: Struktur Kurikulum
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

        $topicBilangan = SubjectTopic::create([
            'subject_id' => $mapelMatematika->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Bilangan Real',
            'code' => 'BIL',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $levelMudah = TopicLevel::create([
            'subject_topic_id' => $topicBilangan->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Operasi Hitung Dasar',
            'is_active' => true,
        ]);

        $levelSedang = TopicLevel::create([
            'subject_topic_id' => $topicBilangan->id,
            'name' => 'Level Sedang',
            'code' => 'MEDIUM',
            'rank_order' => 2,
            'teaching_scope' => 'Pecahan Desimal & Persentase',
            'is_active' => true,
        ]);

        // 2. Layer 2: Guru Ahmad
        $guruAhmad = Employee::create([
            'nip' => 'GUR-AHMAD-L4',
            'name' => 'Ustadz Ahmad Fauzi',
            'gender' => 'L',
            'type' => 'guru',
            'teaching_styles' => ['Visual', 'Sabar & Bertahap'],
            'is_active' => true,
        ]);
        $guruAhmad->branches()->attach($this->branch->id, ['is_primary' => true]);
        $this->competencyService->syncCompetencies($guruAhmad, [
            'subject_ids' => [$mapelMatematika->id],
            'grade_level_ids' => [$grade10->id],
            'topic_level_ids' => [$levelSedang->id],
        ]);

        // 3. Layer 3: Trial Class & Asesmen Diagnostik Siswa
        $trialClass = TrialClass::create([
            'registration_number' => 'TC-2026-FLOW-01',
            'student_name' => 'Usamah bin Zaid',
            'gender' => 'L',
            'parent_name' => 'Zaid',
            'parent_phone' => '081299887766',
            'target_grade_level_id' => $grade10->id,
            'assigned_teacher_id' => $guruAhmad->id,
            'status' => 'selesai',
        ]);

        TrialClassDiagnostic::create([
            'trial_class_id' => $trialClass->id,
            'subject_id' => $mapelMatematika->id,
            'current_grade_level_id' => $grade10->id,
            'recommended_grade_level_id' => $grade10->id,
            'subject_topic_id' => $topicBilangan->id,
            'current_topic_level_id' => $levelMudah->id,
            'recommended_topic_level_id' => $levelSedang->id,
            'diagnostic_score' => 85.0,
            'observer_notes' => 'Dasar operasi hitung sudah tuntas, siap pecahan desimal',
        ]);

        // 4. Layer 4: Siswa Resmi & Inisialisasi Baseline dari Trial Class
        $student = Student::create([
            'school_branch_id' => $this->branch->id,
            'nisn' => '1234998877',
            'nis' => 'NIS-2026-001',
            'name' => 'Usamah bin Zaid',
            'gender' => 'L',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'registration_date' => now(),
        ]);

        // Inisialisasi baseline hasil trial class
        $this->masteryService->initializeBaselineFromTrialClass($student, $trialClass);

        // Verifikasi baseline terbuat:
        // Level Mudah: Tuntas (Baseline skor 85)
        // Level Sedang: Sedang Belajar (Diampu oleh Guru Ahmad)
        $this->assertDatabaseHas('student_level_progress', [
            'student_id' => $student->id,
            'topic_level_id' => $levelMudah->id,
            'status' => 'tuntas',
            'mastery_score' => 85.0,
        ]);
        $this->assertDatabaseHas('student_level_progress', [
            'student_id' => $student->id,
            'topic_level_id' => $levelSedang->id,
            'status' => 'sedang_belajar',
            'employee_id' => $guruAhmad->id,
        ]);

        // 5. Pembelajaran Berjalan: Guru Ahmad Mengupdate Level Sedang Menjadi Tuntas
        $updateResponse = $this->post(route('students.mastery-progress.update', $student->id), [
            'topic_level_id' => $levelSedang->id,
            'status' => 'tuntas',
            'mastery_score' => 95.0,
            'employee_id' => $guruAhmad->id,
            'teacher_notes' => 'Siswa menuntaskan seluruh latihan pecahan desimal dan persentase dengan predikat sangat baik',
        ]);
        $updateResponse->assertRedirect();
        $updateResponse->assertSessionHas('success');

        $this->assertDatabaseHas('student_level_progress', [
            'student_id' => $student->id,
            'topic_level_id' => $levelSedang->id,
            'status' => 'tuntas',
            'mastery_score' => 95.0,
        ]);

        // 6. Verifikasi Progress Report Siswa
        $reportResponse = $this->getJson(route('students.mastery-progress.show', $student->id));
        $reportResponse->assertOk();
        $reportData = $reportResponse->json();

        // Seluruh 2 level pada materi Bilangan telah tuntas dikuasai 100%!
        $this->assertEquals(2, $reportData['summary']['total_mastered']);
        $this->assertEquals(0, $reportData['summary']['total_in_progress']);
        $this->assertEquals(90.0, $reportData['summary']['average_score']); // (85 + 95) / 2 = 90
        $this->assertEquals(100, $reportData['subjects'][0]['completion_percentage']);

        // Verifikasi Halaman Detail Profil Siswa (Student/Show) dapat diakses dengan tab progres_materi
        $showPageResponse = $this->get(route('students.show', $student->id));
        $showPageResponse->assertOk();
        $showPageResponse->assertInertia(fn ($page) => $page
            ->component('Student/Show')
            ->has('masteryReport')
            ->has('allSubjectsWithTopics')
            ->has('teachers')
        );
    }
}

