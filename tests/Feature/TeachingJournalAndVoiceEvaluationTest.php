<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\EmployeePayrollConfig;
use App\Models\GradeLevel;
use App\Models\PayrollSlip;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\Subject;
use App\Models\TeachingJournal;
use App\Models\User;
use App\Services\ParentPortalService;
use App\Services\PayrollService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TeachingJournalAndVoiceEvaluationTest extends TestCase
{
    use RefreshDatabase;

    protected User $teacherUser;
    protected User $otherTeacherUser;
    protected Employee $teacher;
    protected Employee $otherTeacher;
    protected AcademicYear $academicYear;
    protected SchoolClass $schoolClass;
    protected Subject $subject;
    protected Student $student1;
    protected Student $student2;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->teacherUser = User::factory()->create(['name' => 'Rina Kartika, S.Pd.']);
        $this->teacherUser->assignRole('Guru');

        $this->otherTeacherUser = User::factory()->create(['name' => 'Doni Pratama, S.Pd.']);
        $this->otherTeacherUser->assignRole('Guru');

        $this->teacher = Employee::create([
            'user_id' => $this->teacherUser->id,
            'nip' => '199103032020012001',
            'name' => 'Rina Kartika, S.Pd.',
            'gender' => 'P',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $this->otherTeacher = Employee::create([
            'user_id' => $this->otherTeacherUser->id,
            'nip' => '199304042022011002',
            'name' => 'Doni Pratama, S.Pd.',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'honorer',
            'is_active' => true,
        ]);

        $this->academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 7',
            'level_number' => 7,
        ]);

        $this->schoolClass = SchoolClass::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $this->teacher->id,
            'name' => 'VII Eksplorasi',
            'capacity' => 25,
        ]);

        $this->subject = Subject::create([
            'code' => 'IPA-07',
            'name' => 'Sains Terpadu',
            'category' => 'umum',
            'default_hours_per_week' => 3,
            'is_active' => true,
        ]);

        Schedule::create([
            'academic_year_id' => $this->academicYear->id,
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'employee_id' => $this->teacher->id,
            'day_of_week' => 'senin',
            'start_time' => '08:00:00',
            'end_time' => '09:30:00',
            'is_active' => true,
        ]);

        $this->student1 = Student::create([
            'nis' => '202607001',
            'nisn' => '0012345601',
            'name' => 'Budi Pratama',
            'gender' => 'L',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'current_class_id' => $this->schoolClass->id,
        ]);

        $this->student2 = Student::create([
            'nis' => '202607002',
            'nisn' => '0012345602',
            'name' => 'Siti Nurhaliza',
            'gender' => 'P',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'current_class_id' => $this->schoolClass->id,
        ]);
    }

    public function test_teacher_can_store_teaching_journal_with_photo_and_voice_evaluations(): void
    {
        Storage::fake('public');

        $photo = UploadedFile::fake()->image('dokumentasi-sains.jpg', 800, 600);

        $response = $this->actingAs($this->teacherUser)->post(route('teaching-journals.store'), [
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'journal_date' => '2026-10-26',
            'duration_hours' => 2.5,
            'topic' => 'Eksperimen Perubahan Wujud Zat & Kalor',
            'module_achievement' => 'Modul 3 Bab 2 Tuntas 100%',
            'class_obstacles' => 'Alat termometer laboratorium kurang 2 unit',
            'documentation_photo' => $photo,
            'evaluations' => [
                [
                    'student_id' => $this->student1->id,
                    'achievement_tag' => 'sangat_aktif',
                    'raw_voice_transcript' => 'eh budi hari ini udah ngerti banget konsep kalor dan aktif nanya di lab',
                    'formal_narrative' => '',
                ],
                [
                    'student_id' => $this->student2->id,
                    'achievement_tag' => 'perlu_bimbingan',
                    'raw_voice_transcript' => 'siti masih belom paham cara hitung konversi suhu celcius ke fahrenheit',
                    'formal_narrative' => '',
                ],
            ],
        ]);

        $response->assertRedirect();

        $journal = TeachingJournal::where('school_class_id', $this->schoolClass->id)
            ->where('subject_id', $this->subject->id)
            ->firstOrFail();

        $this->assertEquals('Eksperimen Perubahan Wujud Zat & Kalor', $journal->topic);
        $this->assertEquals(2.5, (float) $journal->duration_hours);
        $this->assertNotNull($journal->documentation_photo);
        Storage::disk('public')->assertExists($journal->documentation_photo);

        $eval1 = $journal->evaluations()->where('student_id', $this->student1->id)->firstOrFail();
        $this->assertEquals('sangat_aktif', $eval1->achievement_tag);
        // Pastikan bahasa lisan ("udah", "ngerti banget", "nanya") telah dibersihkan ke bahasa formal
        $this->assertStringNotContainsStringIgnoringCase('udah', $eval1->formal_narrative);
        $this->assertStringNotContainsStringIgnoringCase('banget', $eval1->formal_narrative);
        $this->assertStringContainsStringIgnoringCase('memahami', $eval1->formal_narrative);

        $eval2 = $journal->evaluations()->where('student_id', $this->student2->id)->firstOrFail();
        $this->assertEquals('perlu_bimbingan', $eval2->achievement_tag);
        $this->assertStringNotContainsStringIgnoringCase('belom', $eval2->formal_narrative);
        $this->assertStringContainsStringIgnoringCase('belum', $eval2->formal_narrative);

        // Unauthorized teacher tidak boleh menginput jurnal ke kelas yang bukan ampuannya
        $forbiddenResponse = $this->actingAs($this->otherTeacherUser)->post(route('teaching-journals.store'), [
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'journal_date' => '2026-10-27',
            'duration_hours' => 2.0,
            'topic' => 'Topik Ilegal',
        ]);
        $forbiddenResponse->assertForbidden();
    }

    public function test_class_narrative_mode_automatically_maps_sentences_to_students_and_cleans_language(): void
    {
        $narrative = 'Budi hari ini sangat aktif bikin percobaan dan udah ngerti banget materi kalor. Sedangkan Siti masih perlu bimbingan karena belom paham rumus konversi suhu.';

        $response = $this->actingAs($this->teacherUser)->postJson(route('teaching-journals.parse-narrative'), [
            'school_class_id' => $this->schoolClass->id,
            'narrative' => $narrative,
        ]);

        $response->assertOk();
        $mapped = collect($response->json('mapped_evaluations'))->keyBy('student_id');

        $this->assertTrue($mapped->has($this->student1->id));
        $this->assertTrue($mapped->has($this->student2->id));

        $budiEval = $mapped->get($this->student1->id);
        $this->assertEquals('sangat_aktif', $budiEval['achievement_tag']);
        $this->assertStringNotContainsStringIgnoringCase('udah', $budiEval['formal_narrative']);
        $this->assertStringNotContainsStringIgnoringCase('banget', $budiEval['formal_narrative']);
        $this->assertStringContainsStringIgnoringCase('membuat', $budiEval['formal_narrative']);

        $sitiEval = $mapped->get($this->student2->id);
        $this->assertEquals('perlu_bimbingan', $sitiEval['achievement_tag']);
        $this->assertStringNotContainsStringIgnoringCase('belom', $sitiEval['formal_narrative']);
        $this->assertStringContainsStringIgnoringCase('belum', $sitiEval['formal_narrative']);
    }

    public function test_daily_weekly_monthly_progress_reports_sync_to_parent_portal_and_payroll(): void
    {
        // Simpan 2 jurnal mengajar di bulan Oktober 2026 (total 3.0 jam + 2.0 jam = 5.0 jam)
        $this->actingAs($this->teacherUser)->post(route('teaching-journals.store'), [
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'journal_date' => '2026-10-12',
            'duration_hours' => 3.0,
            'topic' => 'Pengukuran & Besaran Fisika',
            'module_achievement' => 'Modul 1 Selesai',
            'evaluations' => [
                [
                    'student_id' => $this->student1->id,
                    'achievement_tag' => 'paham_mandiri',
                    'raw_voice_transcript' => 'Budi udah paham mandiri cara pakai jangka sorong',
                ],
            ],
        ]);

        $this->actingAs($this->teacherUser)->post(route('teaching-journals.store'), [
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'journal_date' => '2026-10-19',
            'duration_hours' => 2.0,
            'topic' => 'Suhu dan Pemuaian Zat',
            'module_achievement' => 'Modul 2 Selesai',
            'evaluations' => [
                [
                    'student_id' => $this->student1->id,
                    'achievement_tag' => 'sangat_aktif',
                    'raw_voice_transcript' => 'Budi aktif banget diskusi kelompok suhu',
                ],
            ],
        ]);

        // 1. Verifikasi Hierarki Pelaporan Progres Otomatis (Harian, Mingguan, Bulanan) di ParentPortalService
        /** @var ParentPortalService $parentPortalService */
        $parentPortalService = app(ParentPortalService::class);
        $overview = $parentPortalService->getStudentOverview($this->student1);

        $this->assertArrayHasKey('progress_reports', $overview);
        $reports = $overview['progress_reports'];

        // Laporan Harian (Daily Feed)
        $this->assertCount(2, $reports['daily_feed']);
        $this->assertEquals('Suhu dan Pemuaian Zat', $reports['daily_feed'][0]['topic']);

        // Laporan Mingguan (Weekly Compilation)
        $this->assertNotEmpty($reports['weekly_compilation']);
        $this->assertGreaterThanOrEqual(85, $reports['weekly_compilation'][0]['average_comprehension']);

        // Laporan Bulanan (Monthly Summary)
        $this->assertNotEmpty($reports['monthly_summary']);
        $this->assertEquals(2, $reports['monthly_summary'][0]['total_sessions']);

        // 2. Verifikasi Sinkronisasi Jam Jurnal KBM ke PayrollService
        EmployeePayrollConfig::create([
            'employee_id' => $this->teacher->id,
            'base_salary' => 3000000,
            'teaching_rate_per_hour' => 60000,
        ]);

        /** @var PayrollService $payrollService */
        $payrollService = app(PayrollService::class);
        $run = $payrollService->generatePayrollRun(10, 2026, $this->teacherUser->id);

        $slip = PayrollSlip::where('payroll_run_id', $run->id)
            ->where('employee_id', $this->teacher->id)
            ->firstOrFail();

        // Total jam mengajar dari 2 jurnal KBM = 3.0 + 2.0 = 5.0 jam -> Honor = 5.0 x 60.000 = 300.000
        $this->assertEquals(5.0, (float) $slip->teaching_hours);
        $this->assertEquals(300000.0, (float) $slip->teaching_honor_amount);
    }

    public function test_admin_can_manage_evaluation_criteria_with_weights_and_descriptions(): void
    {
        $admin = User::factory()->create(['name' => 'Kepala Sekolah / Admin']);
        $admin->assignRole('Superadmin');

        // 1. Create criterion
        $response = $this->actingAs($admin)->post(route('evaluation-criteria.store'), [
            'name' => 'Kreativitas & Inisiatif',
            'code' => 'KREATIF',
            'weight' => 25.0,
            'description' => 'Kemampuan mengajukan ide baru dan menyelesaikan tantangan secara mandiri.',
            'order' => 5,
            'is_active' => true,
        ]);
        $response->assertRedirect();

        $this->assertDatabaseHas('evaluation_criteria', [
            'name' => 'Kreativitas & Inisiatif',
            'code' => 'KREATIF',
            'weight' => 25.0,
        ]);

        $criterion = \App\Models\EvaluationCriterion::where('code', 'KREATIF')->firstOrFail();

        // 2. Update criterion
        $updateResp = $this->actingAs($admin)->put(route('evaluation-criteria.update', $criterion->id), [
            'name' => 'Kreativitas & Desain Inovasi',
            'code' => 'KREATIF',
            'weight' => 30.0,
            'description' => 'Eksplorasi solusi inovatif.',
            'order' => 5,
            'is_active' => true,
        ]);
        $updateResp->assertRedirect();
        $this->assertEquals('Kreativitas & Desain Inovasi', $criterion->fresh()->name);
        $this->assertEquals(30.0, (float) $criterion->fresh()->weight);

        // 3. Delete criterion
        $deleteResp = $this->actingAs($admin)->delete(route('evaluation-criteria.destroy', $criterion->id));
        $deleteResp->assertRedirect();
        $this->assertDatabaseMissing('evaluation_criteria', ['id' => $criterion->id]);
    }

    public function test_teacher_evaluates_student_with_multiple_criteria_scores_and_calculates_weighted_score(): void
    {
        // Pastikan kriteria aktif tersedia
        $critDisiplin = \App\Models\EvaluationCriterion::firstOrCreate(
            ['code' => 'DISIPLIN'],
            ['name' => 'Kedisiplinan', 'weight' => 20.0, 'description' => 'Kerapian dan ketepatan waktu', 'is_active' => true]
        );
        $critDisiplin->update(['weight' => 20.0]);

        $critAktif = \App\Models\EvaluationCriterion::firstOrCreate(
            ['code' => 'AKTIF'],
            ['name' => 'Keaktifan', 'weight' => 30.0, 'description' => 'Keaktifan tanya jawab', 'is_active' => true]
        );
        $critAktif->update(['weight' => 30.0]);

        $critPaham = \App\Models\EvaluationCriterion::firstOrCreate(
            ['code' => 'PAHAM'],
            ['name' => 'Pemahaman', 'weight' => 50.0, 'description' => 'Penguasaan materi', 'is_active' => true]
        );
        $critPaham->update(['weight' => 50.0]);

        // Disiplin: 100 (bobot 20) -> 2000
        // Aktif: 90 (bobot 30) -> 2700
        // Paham: 80 (bobot 50) -> 4000
        // Total terbobot = (2000 + 2700 + 4000) / (20 + 30 + 50) = 8700 / 100 = 87
        $response = $this->actingAs($this->teacherUser)->post(route('teaching-journals.store'), [
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'journal_date' => '2026-10-28',
            'duration_hours' => 2.0,
            'topic' => 'Sistem Pencernaan Manusia',
            'module_achievement' => 'Bab 4 Tuntas',
            'evaluations' => [
                [
                    'student_id' => $this->student1->id,
                    'raw_voice_transcript' => 'Budi sangat tertib di kelas dan memahami alur pencernaan',
                    'criteria_scores' => [
                        ['evaluation_criterion_id' => $critDisiplin->id, 'score' => 100, 'narrative' => 'Ananda Budi hadir tepat waktu dan mematuhi tata tertib laboratorium.', 'notes' => 'Tepat waktu'],
                        ['evaluation_criterion_id' => $critAktif->id, 'score' => 90, 'narrative' => 'Ananda Budi sangat antusias bertanya mengenai enzim pencernaan.', 'notes' => 'Aktif berdiskusi'],
                        ['evaluation_criterion_id' => $critPaham->id, 'score' => 80, 'narrative' => 'Ananda Budi telah memahami alur sistem pencernaan secara mandiri.', 'notes' => 'Latihan tuntas'],
                    ],
                ],
            ],
        ]);

        $response->assertRedirect();

        $journal = TeachingJournal::where('topic', 'Sistem Pencernaan Manusia')->firstOrFail();
        $eval = $journal->evaluations()->where('student_id', $this->student1->id)->firstOrFail();

        // Skor akhir terbobot tersimpan otomatis
        $this->assertEquals(87, $eval->comprehension_score);
        $this->assertEquals('paham_mandiri', $eval->achievement_tag);

        // Rincian skor dan narasi per kriteria tersimpan di relasi criteriaScores
        $this->assertCount(3, $eval->criteriaScores);
        $this->assertDatabaseHas('student_evaluation_scores', [
            'student_progress_evaluation_id' => $eval->id,
            'evaluation_criterion_id' => $critDisiplin->id,
            'score' => 100,
            'narrative' => 'Ananda Budi hadir tepat waktu dan mematuhi tata tertib laboratorium.',
            'notes' => 'Tepat waktu',
        ]);
        $this->assertDatabaseHas('student_evaluation_scores', [
            'student_progress_evaluation_id' => $eval->id,
            'evaluation_criterion_id' => $critAktif->id,
            'score' => 90,
            'narrative' => 'Ananda Budi sangat antusias bertanya mengenai enzim pencernaan.',
            'notes' => 'Aktif berdiskusi',
        ]);

        // Cek bahwa laporan hierarki memuat rincian criteria_scores beserta narasi mandirinya
        /** @var \App\Services\TeachingJournalService $service */
        $service = app(\App\Services\TeachingJournalService::class);
        $hierarchy = $service->getStudentProgressHierarchy($this->student1->id);

        $firstFeed = $hierarchy['daily_feed'][0];
        $this->assertEquals(87, $firstFeed['comprehension_score']);
        $this->assertNotEmpty($firstFeed['criteria_scores']);
        $this->assertStringContainsString('Kedisiplinan', $firstFeed['criteria_scores'][0]['criterion_name']);
        $this->assertEquals(100, $firstFeed['criteria_scores'][0]['score']);
        $this->assertEquals('Ananda Budi hadir tepat waktu dan mematuhi tata tertib laboratorium.', $firstFeed['criteria_scores'][0]['narrative']);
    }
}

