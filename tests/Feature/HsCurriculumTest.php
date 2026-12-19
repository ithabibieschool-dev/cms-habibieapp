<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Curriculum;
use App\Models\CurriculumCategory;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\HsCurriculumAssignment;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\Subject;
use App\Models\SubjectCategory;
use App\Models\SubjectTopic;
use App\Models\SubjectTopicModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class HsCurriculumTest extends TestCase
{
    use RefreshDatabase;

    protected AcademicYear $academicYear;
    protected GradeLevel $gradeLevel;
    protected User $teacherUser;
    protected Employee $teacherEmployee;
    protected SchoolClass $homeroomClass;
    protected SchoolClass $otherClass;
    protected Student $homeroomStudent;
    protected Student $otherStudent;
    protected User $kepalaTuUser;
    protected User $nonFinanceTuUser;
    protected Curriculum $curriculum;
    protected CurriculumCategory $curriculumCategory;
    protected SubjectCategory $subjectCategory;
    protected Subject $subject;
    protected SubjectTopic $topic1;
    protected SubjectTopic $topic2;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('hs_curriculum.manage', 'web');

        $guruRole = Role::findOrCreate('Guru', 'web');
        $guruRole->givePermissionTo('hs_curriculum.manage');

        $kepalaTuRole = Role::findOrCreate('Kepala TU', 'web');
        $kepalaTuRole->givePermissionTo('hs_curriculum.manage');

        $tuNonKeuRole = Role::findOrCreate('Tata Kelola Non-Keuangan', 'web');
        $tuNonKeuRole->givePermissionTo('hs_curriculum.manage');

        $this->academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $this->gradeLevel = GradeLevel::create([
            'name' => 'Kelas 4 SD',
            'level_number' => 4,
        ]);

        $this->teacherUser = User::factory()->create(['name' => 'Ustadzah Aisyah']);
        $this->teacherUser->assignRole($guruRole);

        $this->teacherEmployee = Employee::create([
            'user_id' => $this->teacherUser->id,
            'nip' => 'GR-001',
            'name' => 'Ustadzah Aisyah',
            'email' => $this->teacherUser->email,
            'type' => 'guru',
            'is_active' => true,
        ]);

        $otherEmployee = Employee::create([
            'nip' => 'GR-002',
            'name' => 'Ustadz Budi',
            'email' => 'budi@habibie.test',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $this->homeroomClass = SchoolClass::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->gradeLevel->id,
            'homeroom_teacher_id' => $this->teacherEmployee->id,
            'name' => '4A Ibn Sina',
            'capacity' => 25,
        ]);

        $this->otherClass = SchoolClass::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->gradeLevel->id,
            'homeroom_teacher_id' => $otherEmployee->id,
            'name' => '4B Al Khawarizmi',
            'capacity' => 25,
        ]);

        $this->homeroomStudent = Student::create([
            'nisn' => '1001001',
            'name' => 'Zaidan Alfarizi',
            'gender' => 'L',
            'current_class_id' => $this->homeroomClass->id,
            'grade_level_id' => $this->gradeLevel->id,
            'status' => 'aktif',
            'learning_type' => 'homeschooling',
        ]);

        $this->otherStudent = Student::create([
            'nisn' => '1001002',
            'name' => 'Nadia Putri',
            'gender' => 'P',
            'current_class_id' => $this->otherClass->id,
            'grade_level_id' => $this->gradeLevel->id,
            'status' => 'aktif',
            'learning_type' => 'reguler',
        ]);

        $this->kepalaTuUser = User::factory()->create();
        $this->kepalaTuUser->assignRole($kepalaTuRole);

        $this->nonFinanceTuUser = User::factory()->create();
        $this->nonFinanceTuUser->assignRole($tuNonKeuRole);

        $this->curriculum = Curriculum::create([
            'name' => 'Kurikulum Habibie',
            'code' => 'KH-01',
            'is_active' => true,
        ]);

        $this->curriculumCategory = CurriculumCategory::create([
            'curriculum_id' => $this->curriculum->id,
            'name' => 'Wajib Nasional',
            'code' => 'WN',
            'order' => 1,
            'is_active' => true,
        ]);

        $branch = SchoolBranch::create([
            'name' => 'Habibie Pusat',
            'code' => 'HP-01',
            'is_active' => true,
        ]);

        $this->subjectCategory = SubjectCategory::create([
            'school_branch_id' => $branch->id,
            'curriculum_category_id' => $this->curriculumCategory->id,
            'name' => 'Sains & Matematika',
            'code' => 'SM',
            'order' => 1,
            'is_active' => true,
        ]);

        $this->subject = Subject::create([
            'curriculum_id' => $this->curriculum->id,
            'subject_category_id' => $this->subjectCategory->id,
            'code' => 'MTK-HS',
            'name' => 'Matematika Singapura',
            'order' => 1,
            'is_active' => true,
        ]);

        $this->topic1 = SubjectTopic::create([
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => 'Bilangan Cacah & Nilai Tempat',
            'code' => 'T1',
            'order' => 1,
            'is_active' => true,
        ]);

        $this->topic2 = SubjectTopic::create([
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => 'Pecahan & Desimal',
            'code' => 'T2',
            'order' => 2,
            'is_active' => true,
        ]);
    }

    public function test_homeroom_teacher_only_sees_own_homeroom_classes_and_students(): void
    {
        $response = $this->actingAs($this->teacherUser)->get(route('hs-curriculum.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('HsCurriculum/Index')
            ->where('isFullAccess', false)
            ->has('classes', 1)
            ->where('classes.0.name', '4A Ibn Sina')
            ->has('classes.0.students', 1)
            ->where('classes.0.students.0.name', 'Zaidan Alfarizi')
        );
    }

    public function test_homeroom_teacher_can_sync_hs_curriculum_for_own_homeroom_student(): void
    {
        $response = $this->actingAs($this->teacherUser)
            ->from(route('hs-curriculum.index'))
            ->put(route('hs-curriculum.students.sync', $this->homeroomStudent), [
                'academic_year_id' => $this->academicYear->id,
                'assignments' => [
                    [
                        'curriculum_id' => $this->curriculum->id,
                        'curriculum_category_id' => $this->curriculumCategory->id,
                        'subject_category_id' => $this->subjectCategory->id,
                        'subject_id' => $this->subject->id,
                        'notes' => 'Fokus CPA tahap konkret',
                        'topic_ids' => [$this->topic1->id, $this->topic2->id],
                    ],
                ],
            ]);

        $response->assertRedirect(route('hs-curriculum.index'));

        $this->assertDatabaseHas('hs_curriculum_assignments', [
            'academic_year_id' => $this->academicYear->id,
            'student_id' => $this->homeroomStudent->id,
            'curriculum_id' => $this->curriculum->id,
            'curriculum_category_id' => $this->curriculumCategory->id,
            'subject_category_id' => $this->subjectCategory->id,
            'subject_id' => $this->subject->id,
            'notes' => 'Fokus CPA tahap konkret',
        ]);

        $this->assertDatabaseCount('hs_curriculum_assignment_topics', 2);

        // Pastikan halaman index memuat hasil pemetaan tanpa lazy-loading violation
        $reload = $this->actingAs($this->teacherUser)->get(route('hs-curriculum.index'));
        $reload->assertOk();
        $reload->assertInertia(fn (Assert $page) => $page
            ->where('classes.0.students.0.assignments.0.subject_name', 'Matematika Singapura')
            ->has('classes.0.students.0.assignments.0.topic_ids', 2)
        );
    }

    public function test_homeroom_teacher_cannot_manage_student_from_another_class(): void
    {
        $response = $this->actingAs($this->teacherUser)
            ->put(route('hs-curriculum.students.sync', $this->otherStudent), [
                'academic_year_id' => $this->academicYear->id,
                'assignments' => [
                    [
                        'curriculum_id' => $this->curriculum->id,
                        'subject_id' => $this->subject->id,
                        'topic_ids' => [$this->topic1->id],
                    ],
                ],
            ]);

        $response->assertForbidden();
        $this->assertDatabaseCount('hs_curriculum_assignments', 0);
    }

    public function test_kepala_tu_and_non_finance_tu_can_view_all_classes_and_manage_any_student(): void
    {
        $tuIndex = $this->actingAs($this->nonFinanceTuUser)->get(route('hs-curriculum.index'));
        $tuIndex->assertOk();
        $tuIndex->assertInertia(fn (Assert $page) => $page
            ->where('isFullAccess', true)
            ->has('classes', 2)
        );

        $kepalaTuSync = $this->actingAs($this->kepalaTuUser)
            ->put(route('hs-curriculum.students.sync', $this->otherStudent), [
                'academic_year_id' => $this->academicYear->id,
                'assignments' => [
                    [
                        'curriculum_id' => $this->curriculum->id,
                        'subject_id' => $this->subject->id,
                        'topic_ids' => [$this->topic1->id],
                    ],
                ],
            ]);

        $kepalaTuSync->assertRedirect();
        $this->assertDatabaseHas('hs_curriculum_assignments', [
            'student_id' => $this->otherStudent->id,
            'subject_id' => $this->subject->id,
        ]);
    }

    public function test_homeroom_teacher_can_set_class_default_and_apply_to_unconfigured_students_only(): void
    {
        $secondHomeroomStudent = Student::create([
            'nisn' => '1001003',
            'name' => 'Fatimah Zahra',
            'gender' => 'P',
            'current_class_id' => $this->homeroomClass->id,
            'grade_level_id' => $this->gradeLevel->id,
            'status' => 'aktif',
            'learning_type' => 'homeschooling',
        ]);

        // Siswa pertama sudah punya pemetaan khusus (hanya topic1)
        $this->actingAs($this->teacherUser)
            ->put(route('hs-curriculum.students.sync', $this->homeroomStudent), [
                'academic_year_id' => $this->academicYear->id,
                'assignments' => [
                    [
                        'curriculum_id' => $this->curriculum->id,
                        'subject_id' => $this->subject->id,
                        'notes' => 'Khusus Zaidan',
                        'topic_ids' => [$this->topic1->id],
                    ],
                ],
            ])
            ->assertRedirect();

        // Wali kelas mengatur default kelas (topic1 + topic2) dengan mode missing_only
        $response = $this->actingAs($this->teacherUser)
            ->from(route('hs-curriculum.index'))
            ->put(route('hs-curriculum.classes.default.sync', $this->homeroomClass), [
                'academic_year_id' => $this->academicYear->id,
                'apply_mode' => 'missing_only',
                'assignments' => [
                    [
                        'curriculum_id' => $this->curriculum->id,
                        'curriculum_category_id' => $this->curriculumCategory->id,
                        'subject_category_id' => $this->subjectCategory->id,
                        'subject_id' => $this->subject->id,
                        'notes' => 'Default Kelas 4A',
                        'topic_ids' => [$this->topic1->id, $this->topic2->id],
                    ],
                ],
            ]);

        $response->assertRedirect(route('hs-curriculum.index'));

        $this->assertDatabaseHas('hs_class_curriculum_defaults', [
            'academic_year_id' => $this->academicYear->id,
            'school_class_id' => $this->homeroomClass->id,
            'subject_id' => $this->subject->id,
        ]);

        // Siswa pertama tetap memakai pemetaan khususnya ('Khusus Zaidan'), tidak tertimpa
        $this->assertDatabaseHas('hs_curriculum_assignments', [
            'student_id' => $this->homeroomStudent->id,
            'notes' => 'Khusus Zaidan',
        ]);

        // Siswa kedua yang belum diatur otomatis mendapat default kelas ('Default Kelas 4A')
        $this->assertDatabaseHas('hs_curriculum_assignments', [
            'student_id' => $secondHomeroomStudent->id,
            'notes' => 'Default Kelas 4A',
        ]);
    }

    public function test_homeroom_teacher_cannot_set_default_for_another_class(): void
    {
        $response = $this->actingAs($this->teacherUser)
            ->put(route('hs-curriculum.classes.default.sync', $this->otherClass), [
                'academic_year_id' => $this->academicYear->id,
                'apply_mode' => 'none',
                'assignments' => [
                    [
                        'curriculum_id' => $this->curriculum->id,
                        'subject_id' => $this->subject->id,
                        'topic_ids' => [$this->topic1->id],
                    ],
                ],
            ]);

        $response->assertForbidden();
        $this->assertDatabaseCount('hs_class_curriculum_defaults', 0);
    }

    public function test_homeroom_teacher_can_sync_hs_action_modules_for_own_student(): void
    {
        $mod1 = SubjectTopicModule::create([
            'subject_topic_id' => $this->topic1->id,
            'name' => 'Modul 1A: Nilai Tempat',
            'code' => 'M1A',
            'order' => 1,
            'is_active' => true,
        ]);

        $mod2 = SubjectTopicModule::create([
            'subject_topic_id' => $this->topic1->id,
            'name' => 'Modul 1B: Latihan Bilangan',
            'code' => 'M1B',
            'order' => 2,
            'is_active' => true,
        ]);

        $unrelatedMod = SubjectTopicModule::create([
            'subject_topic_id' => $this->topic2->id,
            'name' => 'Modul Topik 2 (Tidak Di-assign)',
            'order' => 1,
            'is_active' => true,
        ]);

        // Set HS Curriculum siswa hanya untuk topic1
        $this->actingAs($this->teacherUser)
            ->put(route('hs-curriculum.students.sync', $this->homeroomStudent), [
                'academic_year_id' => $this->academicYear->id,
                'assignments' => [
                    [
                        'curriculum_id' => $this->curriculum->id,
                        'subject_id' => $this->subject->id,
                        'topic_ids' => [$this->topic1->id],
                    ],
                ],
            ])
            ->assertRedirect();

        $assignment = HsCurriculumAssignment::where('student_id', $this->homeroomStudent->id)->firstOrFail();

        // Simpan HS Action: pilih mod1 saja (dan coba kirim unrelatedMod yang tidak valid)
        $actionResponse = $this->actingAs($this->teacherUser)
            ->from(route('hs-curriculum.index'))
            ->put(route('hs-curriculum.students.action.sync', $this->homeroomStudent), [
                'academic_year_id' => $this->academicYear->id,
                'actions' => [
                    [
                        'hs_curriculum_assignment_id' => $assignment->id,
                        'modules' => [
                            [
                                'subject_topic_id' => $this->topic1->id,
                                'subject_topic_module_id' => $mod1->id,
                            ],
                            [
                                'subject_topic_id' => $this->topic2->id,
                                'subject_topic_module_id' => $unrelatedMod->id,
                            ],
                        ],
                    ],
                ],
            ]);

        $actionResponse->assertRedirect(route('hs-curriculum.index'));

        $this->assertDatabaseCount('hs_action_modules', 1);
        $this->assertDatabaseHas('hs_action_modules', [
            'hs_curriculum_assignment_id' => $assignment->id,
            'subject_topic_id' => $this->topic1->id,
            'subject_topic_module_id' => $mod1->id,
        ]);
        $this->assertDatabaseMissing('hs_action_modules', [
            'subject_topic_module_id' => $mod2->id,
        ]);

        // Pastikan halaman index memuat modul topik dan action_modules tanpa lazy-loading violation
        $reload = $this->actingAs($this->teacherUser)->get(route('hs-curriculum.index'));
        $reload->assertOk();
        $reload->assertInertia(fn (Assert $page) => $page
            ->has('classes.0.students.0.assignments.0.topics.0.modules', 2)
            ->has('classes.0.students.0.assignments.0.action_modules', 1)
            ->where('classes.0.students.0.assignments.0.action_modules.0.subject_topic_module_id', $mod1->id)
        );
    }

    public function test_homeroom_teacher_cannot_sync_hs_action_for_another_class_student(): void
    {
        $response = $this->actingAs($this->teacherUser)
            ->put(route('hs-curriculum.students.action.sync', $this->otherStudent), [
                'academic_year_id' => $this->academicYear->id,
                'actions' => [],
            ]);

        $response->assertForbidden();
    }
}
