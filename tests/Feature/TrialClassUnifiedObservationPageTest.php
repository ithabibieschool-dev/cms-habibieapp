<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class TrialClassUnifiedObservationPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::firstOrCreate(['name' => 'admissions.view']);
        Permission::firstOrCreate(['name' => 'admissions.manage']);
    }

    public function test_can_view_unified_observation_and_diagnostic_page(): void
    {
        $user = User::factory()->create();
        $user->givePermissionTo(['admissions.view', 'admissions.manage']);

        $branch = SchoolBranch::create([
            'name' => 'Cabang Surabaya',
            'code' => 'SBY01',
            'is_active' => true,
        ]);

        $academicYear = AcademicYear::create([
            'name' => '2026/2027 Ganjil',
            'code' => '2026-1',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10 SMP',
            'level_number' => 10,
            'phase' => 'D',
            'school_branch_id' => $branch->id,
            'is_active' => true,
        ]);

        $subject = Subject::create([
            'name' => 'Matematika',
            'code' => 'MTK',
            'school_branch_id' => $branch->id,
            'is_active' => true,
        ]);

        $topic = SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => 'Bilangan',
            'code' => 'BIL-01',
            'category' => 'akademik_umum',
            'order' => 1,
            'is_active' => true,
        ]);

        $topicLevel = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level Mudah',
            'code' => 'BIL-L1',
            'rank_order' => 1,
            'teaching_scope' => 'mudah',
            'is_active' => true,
        ]);

        $teacher = Employee::create([
            'name' => 'Ahmad Dahlan, S.Pd.',
            'nip' => '199001012015011001',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $teacher->subjects()->attach($subject->id);
        $teacher->gradeLevels()->attach($gradeLevel->id);
        $teacher->topicLevels()->attach($topicLevel->id);
        $teacher->branches()->attach($branch->id, ['is_primary' => true]);

        $trialClass = TrialClass::create([
            'registration_number' => 'TC-202611-0099',
            'academic_year_id' => $academicYear->id,
            'student_name' => 'Rayhan Arya',
            'gender' => 'L',
            'target_grade_level_id' => $gradeLevel->id,
            'learning_type' => 'reguler',
            'parent_name' => 'Bapak Arya',
            'parent_phone' => '081234567899',
            'assigned_teacher_id' => $teacher->id,
            'status' => 'terjadwal',
        ]);

        // 1. Test GET Show Page
        $response = $this->actingAs($user)->get(route('trial-classes.show', $trialClass->id));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('TrialClass/Show')
            ->has('trialClass')
            ->where('trialClass.student_name', 'Rayhan Arya')
            ->has('allGradeLevels')
            ->has('allSubjectsWithTopics')
        );

        // 2. Test Scan Observation Image Upload
        \Illuminate\Support\Facades\Storage::fake('public');
        $fakeImage = \Illuminate\Http\UploadedFile::fake()->image('lembar_observasi_habibie.jpg', 1200, 1600);

        $scanResponse = $this->actingAs($user)->post(
            route('trial-classes.scan-observation', $trialClass->id),
            ['observation_image' => $fakeImage]
        );

        $scanResponse->assertOk();
        $scanResponse->assertJson(['success' => true]);
        $scanResponse->assertJsonStructure(['data' => ['data_trial', 'hasil_akademis', 'aspek_observasi', 'hasil_akhir']]);

        // 3. Test Unified POST Submit (Observasi + Lembar Digital + Diagnostik dalam 1 submit)
        $payload = [
            'status' => 'selesai',
            'observation_score' => 90,
            'recommendation' => 'recommended',
            'teacher_notes' => 'Anak sangat antusias, interaksi positif dengan guru dan cepat menyerap instruksi dasar.',
            'observation_sheet_data' => [
                'data_trial' => [
                    'guru_akademis' => 'Bunda Diana',
                    'guru_playground' => '-',
                    'status_sekolah' => 'sekolah',
                ],
                'hasil_akademis' => [
                    'baca' => ['level' => 'level_3', 'keterangan' => 'Sudah sesuai tingkatan kelas'],
                    'matematika' => ['level' => 'level_2', 'keterangan' => 'Mampu hitung dasar'],
                    'tulis' => ['level' => 'level_2', 'keterangan' => 'Rapi'],
                ],
                'catatan_akademis' => 'Memahami teks sudah bagus.',
                'minat_bakat' => 'Fotografi dan taekwondo.',
                'catatan_sosial' => 'Cepat akrab dengan teman.',
                'aspek_observasi' => [
                    'atensi_fokus' => ['umum' => 4, 'guru' => 4, 'teman' => 3, 'benda' => 4, 'semua_orang' => 4, 'benda_luar' => 4],
                ],
                'hasil_akhir' => [
                    'kesimpulan' => 'Anak mandiri dan pintar.',
                    'program_yang_diambil' => 'Mandiri SMP',
                    'shadow_teacher_needed' => false,
                    'jadwal' => 'Pagi',
                ],
            ],
            'diagnostics' => [
                [
                    'subject_id' => $subject->id,
                    'current_grade_level_id' => $gradeLevel->id,
                    'recommended_grade_level_id' => $gradeLevel->id,
                    'subject_topic_id' => $topic->id,
                    'current_topic_level_id' => $topicLevel->id,
                    'recommended_topic_level_id' => $topicLevel->id,
                    'diagnostic_score' => 88,
                    'observer_notes' => 'Siap mulai dari topik Bilangan Level Mudah.',
                ],
            ],
            'selected_employee_id' => $teacher->id,
        ];

        $postResponse = $this->actingAs($user)->post(
            route('trial-classes.observation-and-diagnostics.store', $trialClass->id),
            $payload
        );

        $postResponse->assertRedirect();
        $postResponse->assertSessionHas('success');

        $trialClass->refresh();
        $this->assertEquals('selesai', $trialClass->status);
        $this->assertStringContainsString('Anak sangat antusias', $trialClass->teacher_feedback_notes);
        $this->assertCount(1, $trialClass->diagnostics);
        $this->assertCount(1, $trialClass->teacherRecommendations);
        $this->assertTrue($trialClass->teacherRecommendations->first()->is_selected);
    }

    public function test_can_manage_custom_observation_aspects(): void
    {
        $user = User::factory()->create();
        $user->givePermissionTo(['admissions.view', 'admissions.manage']);

        // 1. GET aspects list (auto seeds default if empty)
        $getResponse = $this->actingAs($user)->get(route('trial-class-aspects.index'));
        $getResponse->assertOk();
        $aspects = $getResponse->json();
        $this->assertNotEmpty($aspects);

        // 2. CREATE custom aspect with options and matrix
        $createResponse = $this->actingAs($user)->post(route('trial-class-aspects.store'), [
            'title' => '5. Anak tetap tenang / mudah teralihkan saat ada aktivitas',
            'code' => 'ketenangan_kustom',
            'type' => 'option_and_matrix',
            'options' => ['Anak tetap tenang & fokus', 'Mudah teralihkan saat melihat aktivitas sekitar'],
            'has_environment_matrix' => true,
            'default_score' => 5,
            'order_index' => 12,
        ]);

        $createResponse->assertRedirect();
        $createResponse->assertSessionHas('success');

        $this->assertDatabaseHas('trial_observation_aspects', [
            'code' => 'ketenangan_kustom',
            'type' => 'option_and_matrix',
            'has_environment_matrix' => 1,
        ]);

        $aspect = \App\Models\TrialObservationAspect::where('code', 'ketenangan_kustom')->first();
        $this->assertNotNull($aspect);
        $this->assertCount(2, $aspect->options);

        // 3. UPDATE aspect
        $updateResponse = $this->actingAs($user)->put(route('trial-class-aspects.update', $aspect->id), [
            'title' => '5. Ketenangan & Ketahanan Fokus (Updated)',
            'type' => 'option_and_matrix',
            'options' => ['Tenang', 'Teralihkan'],
            'has_environment_matrix' => true,
            'default_score' => 4,
            'order_index' => 12,
            'is_active' => true,
        ]);

        $updateResponse->assertRedirect();
        $aspect->refresh();
        $this->assertEquals('5. Ketenangan & Ketahanan Fokus (Updated)', $aspect->title);
        $this->assertEquals(4, $aspect->default_score);

        // 4. CREATE aspect with empty title (nullable / no title)
        $emptyTitleResponse = $this->actingAs($user)->post(route('trial-class-aspects.store'), [
            'title' => '',
            'code' => 'opsi_tanpa_judul',
            'type' => 'option',
            'options' => ['Pilihan 1', 'Pilihan 2'],
            'has_environment_matrix' => false,
        ]);
        $emptyTitleResponse->assertRedirect();
        $this->assertDatabaseHas('trial_observation_aspects', [
            'code' => 'opsi_tanpa_judul',
            'title' => null,
            'type' => 'option',
        ]);

        // 5. DELETE aspect
        $deleteResponse = $this->actingAs($user)->delete(route('trial-class-aspects.destroy', $aspect->id));
        $deleteResponse->assertRedirect();
        $this->assertDatabaseMissing('trial_observation_aspects', ['id' => $aspect->id]);
    }

    public function test_can_render_print_observation_pdf_page(): void
    {
        $user = User::factory()->create();
        $user->givePermissionTo(['admissions.view']);

        $academicYear = AcademicYear::create([
            'name' => '2026/2027 Ganjil',
            'code' => '2026-1',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $branch = SchoolBranch::create([
            'name' => 'Cabang Utama',
            'code' => 'CB01',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
            'phase' => 'E',
            'school_branch_id' => $branch->id,
            'is_active' => true,
        ]);

        $trialClass = TrialClass::create([
            'registration_number' => 'TC-202611-0100',
            'academic_year_id' => $academicYear->id,
            'target_grade_level_id' => $gradeLevel->id,
            'student_name' => 'Muhammad Al-Basir',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'parent_name' => 'Bapak Al-Basir',
            'parent_phone' => '081234567800',
            'status' => 'selesai',
            'observation_sheet_data' => [
                'data_trial' => [
                    'guru_akademis' => 'Bunda Diana',
                    'guru_playground' => '-',
                    'status_sekolah' => 'sekolah',
                ],
                'aspek_observasi' => [
                    'ketenangan' => [
                        'selected_option' => 'Anak tetap tenang & fokus',
                        'umum' => 5,
                        'guru' => 5,
                        'teman' => 5,
                        'benda' => 5,
                        'semua_orang' => 5,
                        'benda_luar' => 5,
                    ],
                ],
            ],
        ]);

        $response = $this->actingAs($user)->get(route('trial-classes.print-observation', $trialClass->id));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('TrialClass/PrintObservation')
            ->has('trialClass')
            ->where('trialClass.student_name', 'Muhammad Al-Basir')
            ->has('observationAspects')
        );
    }
}

