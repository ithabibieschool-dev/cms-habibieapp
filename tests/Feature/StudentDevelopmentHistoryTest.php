<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentLevelProgress;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use App\Models\TrialClassDiagnostic;
use App\Models\TrialClassOffer;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentDevelopmentHistoryTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected Student $student;
    protected TrialClass $trialClass;
    protected TrialClassOffer $offer;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
        $this->seed(\Database\Seeders\SettingSeeder::class);

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $branch = SchoolBranch::create([
            'name' => 'Habibie Dirgantara',
            'code' => 'HBB-DGT',
            'type' => 'cabang_sekolah',
            'curriculum_mode' => 'independent',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create([
            'name' => 'Kelas 1 SD',
            'level_number' => 1,
            'educational_stage' => 'sd',
        ]);

        $teacherUser = User::factory()->create(['name' => 'Ust. Fauzi, S.Pd.']);
        $teacherUser->assignRole('Guru');
        $academicTeacher = Employee::create([
            'user_id' => $teacherUser->id,
            'name' => 'Ust. Fauzi, S.Pd.',
            'nip' => '199106122016021008',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $playgroundUser = User::factory()->create(['name' => 'Bunda Nadia, S.Pd.']);
        $playgroundUser->assignRole('Guru');
        $playgroundTeacher = Employee::create([
            'user_id' => $playgroundUser->id,
            'name' => 'Bunda Nadia, S.Pd.',
            'nip' => '199308252018032011',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $subject = Subject::create([
            'code' => 'MTK-INT',
            'name' => 'Matematika Terpadu',
            'order' => 1,
        ]);

        $topic = SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $grade->id,
            'name' => 'Operasi Bilangan',
            'code' => 'MTK-BIL',
            'order' => 1,
            'is_active' => true,
        ]);

        $level1 = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level 1: Dasar Membilang',
            'code' => 'MTK-BIL-L1',
            'rank_order' => 1,
            'teaching_scope' => 'dasar',
            'is_active' => true,
        ]);

        $level2 = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level 2: Penjumlahan 1-100',
            'code' => 'MTK-BIL-L2',
            'rank_order' => 2,
            'teaching_scope' => 'mudah',
            'is_active' => true,
        ]);

        // Buat Trial Class
        $this->trialClass = TrialClass::create([
            'registration_number' => 'TC-202611-TEST',
            'academic_year_id' => $year->id,
            'student_name' => 'Aisyah Zahira Test',
            'gender' => 'P',
            'birth_date' => '2019-09-18',
            'target_grade_level_id' => $grade->id,
            'learning_type' => 'reguler',
            'parent_name' => 'Ibu Dokter Rina',
            'parent_phone' => '081234567890',
            'parent_email' => 'rina.test@gmail.com',
            'child_interests_notes' => 'Suka eksperimen sains air dan balok susun.',
            'assigned_teacher_id' => $academicTeacher->id,
            'assigned_teacher_2_id' => $playgroundTeacher->id,
            'scheduled_date' => '2026-11-01',
            'scheduled_time_start' => '09:00:00',
            'scheduled_time_end' => '10:30:00',
            'session_type' => 'tatap_muka',
            'status' => 'selesai',
            'observation_sheet_data' => [
                'school_status' => 'sekolah',
                'shadow_teacher' => false,
                'summary_interests' => 'Gemar eksplorasi sains dan berhitung.',
                'summary_academic' => 'Membaca lancar dan penjumlahan mandiri.',
                'summary_behavior' => 'Santun dan kooperatif.',
                'aspects' => [
                    'Atensi' => ['score' => 5],
                    'Kemandirian' => ['score' => 4],
                ],
            ],
        ]);

        // Diagnostik Layer 3
        TrialClassDiagnostic::create([
            'trial_class_id' => $this->trialClass->id,
            'subject_id' => $subject->id,
            'current_grade_level_id' => $grade->id,
            'recommended_grade_level_id' => $grade->id,
            'subject_topic_id' => $topic->id,
            'current_topic_level_id' => $level1->id,
            'recommended_topic_level_id' => $level2->id,
            'diagnostic_score' => 92,
            'observer_notes' => 'Fondasi membilang sangat kuat.',
        ]);

        // Siswa aktif di Buku Induk
        $this->student = Student::create([
            'school_branch_id' => $branch->id,
            'nisn' => '0011223344',
            'nis' => '202601001',
            'nik' => '1471011508190001',
            'name' => 'Aisyah Zahira Test',
            'gender' => 'P',
            'birth_place' => 'Pekanbaru',
            'birth_date' => '2019-09-18',
            'religion' => 'Islam',
            'father_name' => 'Drs. Rina',
            'father_phone' => '081234567890',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'admission_date' => '2026-11-02',
        ]);

        // Offer
        $this->offer = TrialClassOffer::create([
            'trial_class_id' => $this->trialClass->id,
            'offer_number' => 'SPB/2026/XI/TEST',
            'issue_date' => '2026-11-01',
            'valid_until' => '2026-11-15',
            'standard_entrance_fee' => 12000000,
            'standard_monthly_spp' => 1200000,
            'standard_uniform_book_fee' => 2000000,
            'negotiated_entrance_fee' => 12000000,
            'negotiated_monthly_spp' => 1200000,
            'payment_scheme' => 'cicilan_3x',
            'installment_count' => 3,
            'down_payment' => 4000000,
            'negotiation_status' => 'deal',
            'deal_date' => '2026-11-02',
            'converted_student_id' => $this->student->id,
        ]);

        // Layer 5 Progres Level
        StudentLevelProgress::create([
            'student_id' => $this->student->id,
            'subject_id' => $subject->id,
            'grade_level_id' => $grade->id,
            'subject_topic_id' => $topic->id,
            'topic_level_id' => $level1->id,
            'employee_id' => $academicTeacher->id,
            'academic_year_id' => $year->id,
            'status' => 'tuntas',
            'mastery_score' => 95,
            'started_at' => '2026-11-02',
            'completed_at' => '2026-11-05',
            'teacher_notes' => 'Menyelesaikan level 1 dengan sempurna.',
        ]);
    }

    public function test_student_detail_page_provides_rich_development_history_props(): void
    {
        $response = $this->actingAs($this->adminUser)
            ->get(route('students.show', $this->student->id));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Student/Show')
            ->has('developmentHistory')
            ->has('developmentHistory.admission')
            ->has('developmentHistory.trial_class')
            ->has('developmentHistory.mastery_timeline')
            ->has('developmentHistory.summary')
            ->where('developmentHistory.trial_class.registration_number', 'TC-202611-TEST')
            ->where('developmentHistory.trial_class.academic_teacher', 'Ust. Fauzi, S.Pd.')
            ->where('developmentHistory.trial_class.playground_teacher', 'Bunda Nadia, S.Pd.')
            ->where('developmentHistory.trial_class.observation_sheet.school_status', 'sekolah')
            ->where('developmentHistory.trial_class.observation_sheet.shadow_teacher', false)
            ->where('developmentHistory.summary.total_mastered_levels', 1)
            ->where('developmentHistory.summary.average_mastery_score', fn ($score) => (float) $score === 95.0)
        );
    }
}
