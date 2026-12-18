<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\AdmissionApplication;
use App\Models\AdmissionBatch;
use App\Models\CurriculumCategory;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\SubjectType;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Wave14FormRequestValidationTest extends TestCase
{
    use RefreshDatabase;

    protected User $superadmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->superadmin = User::factory()->create();
        $this->superadmin->assignRole('Superadmin');
    }

    public function test_school_class_clone_and_sync_subjects_form_requests(): void
    {
        $sourceYear = AcademicYear::create([
            'name' => '2025/2026',
            'start_date' => '2025-07-01',
            'end_date' => '2026-06-30',
            'is_active' => false,
        ]);
        $targetYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $grade = GradeLevel::create(['name' => 'Kelas 10', 'level_number' => 10]);
        $class = SchoolClass::create([
            'academic_year_id' => $sourceYear->id,
            'grade_level_id' => $grade->id,
            'name' => '10-A',
            'capacity' => 30,
        ]);
        $subject = Subject::create(['code' => 'FIS-10', 'name' => 'Fisika']);

        $this->actingAs($this->superadmin)->post(route('academic.classes.clone'), [
            'source_academic_year_id' => $sourceYear->id,
            'target_academic_year_id' => $targetYear->id,
            'copy_homeroom_teacher' => false,
            'on_duplicate' => 'skip',
        ])->assertRedirect();

        $this->actingAs($this->superadmin)->post(route('academic.classes.subjects.sync', $class->id), [
            'items' => [
                ['subject_id' => $subject->id, 'grade_level_id' => $grade->id, 'hours_per_week' => 4, 'is_active' => true],
            ],
        ])->assertRedirect();
    }

    public function test_subject_type_and_curriculum_category_form_requests(): void
    {
        $this->actingAs($this->superadmin)->post(route('academic.subject-types.store'), [
            'name' => 'Muatan Lokal',
            'code' => 'mulok',
            'is_active' => true,
        ])->assertRedirect();

        $subjectType = SubjectType::where('code', 'mulok')->firstOrFail();

        $this->actingAs($this->superadmin)->patch(route('academic.subject-types.update', $subjectType->id), [
            'name' => 'Muatan Lokal Daerah',
            'code' => 'mulok',
            'is_active' => true,
        ])->assertRedirect();
        $this->assertEquals('Muatan Lokal Daerah', $subjectType->fresh()->name);

        $this->actingAs($this->superadmin)->post(route('curriculum-categories.store'), [
            'code' => 'KUR-INTI',
            'name' => 'Kurikulum Inti',
            'order' => 1,
            'is_active' => true,
        ])->assertRedirect();

        $cat = CurriculumCategory::where('code', 'KUR-INTI')->firstOrFail();

        $this->actingAs($this->superadmin)->put(route('curriculum-categories.update', $cat->id), [
            'code' => 'KUR-INTI',
            'name' => 'Kurikulum Inti Revisi',
            'order' => 1,
            'is_active' => true,
        ])->assertRedirect();
        $this->assertEquals('Kurikulum Inti Revisi', $cat->fresh()->name);
    }

    public function test_admission_status_and_convert_form_requests(): void
    {
        $year = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $grade = GradeLevel::create(['name' => 'Kelas 1', 'level_number' => 1]);
        $class = SchoolClass::create([
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'name' => '1-A',
            'capacity' => 25,
        ]);
        $batch = AdmissionBatch::create([
            'academic_year_id' => $year->id,
            'name' => 'Gelombang 1',
            'batch_code' => 'GEL-1',
            'start_date' => '2026-01-01',
            'end_date' => '2026-06-01',
            'quota' => 50,
            'registration_fee' => 100000,
            'is_active' => true,
        ]);
        $app = AdmissionApplication::create([
            'admission_batch_id' => $batch->id,
            'registration_number' => 'PPDB-2026-0001',
            'name' => 'Calon Siswa A',
            'gender' => 'L',
            'birth_date' => '2018-05-10',
            'target_grade_level_id' => $grade->id,
            'learning_type' => 'reguler',
            'status' => 'submitted',
        ]);

        $this->actingAs($this->superadmin)->patch(route('admissions.status', $app->id), [
            'status' => 'accepted',
            'assessment_score' => 90,
            'review_notes' => 'Lolos seleksi',
        ])->assertRedirect();

        $this->actingAs($this->superadmin)->post(route('admissions.convert', $app->id), [
            'school_class_id' => $class->id,
            'nis' => '2026001',
        ])->assertRedirect();

        $this->assertNotNull($app->fresh()->converted_to_student_id);
    }
}
