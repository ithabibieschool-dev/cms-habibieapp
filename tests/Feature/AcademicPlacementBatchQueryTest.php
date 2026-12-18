<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\SchoolClassSubject;
use App\Models\Student;
use App\Models\StudentSubjectEnrollment;
use App\Models\Subject;
use App\Models\User;
use App\Services\AcademicPlacementService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AcademicPlacementBatchQueryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_batch_effective_subjects_avoids_n_plus_one_and_matches_single_student_result(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create(['name' => 'Kelas 10', 'level_number' => 10]);

        $classA = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $grade->id,
            'name' => '10-A',
            'capacity' => 30,
        ]);

        $classB = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $grade->id,
            'name' => '10-B',
            'capacity' => 30,
        ]);

        $math = Subject::create(['name' => 'Matematika', 'code' => 'MAT', 'is_active' => true]);
        $english = Subject::create(['name' => 'Bahasa Inggris', 'code' => 'ENG', 'is_active' => true]);
        $physics = Subject::create(['name' => 'Fisika', 'code' => 'FIS', 'is_active' => true]);

        SchoolClassSubject::create([
            'school_class_id' => $classA->id,
            'subject_id' => $math->id,
            'grade_level_id' => $grade->id,
            'hours_per_week' => 4,
            'is_active' => true,
        ]);
        SchoolClassSubject::create([
            'school_class_id' => $classA->id,
            'subject_id' => $english->id,
            'grade_level_id' => $grade->id,
            'hours_per_week' => 3,
            'is_active' => true,
        ]);
        SchoolClassSubject::create([
            'school_class_id' => $classB->id,
            'subject_id' => $physics->id,
            'grade_level_id' => $grade->id,
            'hours_per_week' => 3,
            'is_active' => true,
        ]);

        $students = collect();
        for ($i = 1; $i <= 15; $i++) {
            $students->push(Student::create([
                'name' => "Siswa {$i}",
                'gender' => $i % 2 === 0 ? 'P' : 'L',
                'nis' => "80{$i}",
                'learning_type' => 'reguler',
                'status' => 'aktif',
                'current_class_id' => $i <= 10 ? $classA->id : $classB->id,
                'grade_level_id' => $grade->id,
            ]));
        }

        // Override untuk siswa pertama: ganti English -> Physics di classB
        StudentSubjectEnrollment::create([
            'student_id' => $students[0]->id,
            'academic_year_id' => $academicYear->id,
            'enrollment_type' => 'cross_class',
            'replaced_subject_id' => $english->id,
            'subject_id' => $physics->id,
            'target_school_class_id' => $classB->id,
            'target_grade_level_id' => $grade->id,
            'is_active' => true,
        ]);

        $service = app(AcademicPlacementService::class);

        DB::flushQueryLog();
        DB::enableQueryLog();
        $batchResult = $service->getEffectiveSubjectsForStudents($students, $academicYear->id);
        $queryCount = count(DB::getQueryLog());
        DB::disableQueryLog();

        // Batch loading harus konstan (jauh di bawah jumlah siswa = 15)
        $this->assertLessThanOrEqual(12, $queryCount);
        $this->assertCount(15, $batchResult);

        // Hasil untuk siswa override harus sama persis dengan single-student method
        $single0 = $service->getEffectiveSubjectsForStudent($students[0], $academicYear->id)
            ->pluck('subject_id')
            ->sort()
            ->values()
            ->all();
        $batch0 = $batchResult->get($students[0]->id)
            ->pluck('subject_id')
            ->sort()
            ->values()
            ->all();

        $this->assertEquals($single0, $batch0);
        $this->assertEqualsCanonicalizing([$math->id, $physics->id], $batch0);

        // Pastikan halaman /learning-preparation merender tanpa lazy-loading violation
        $admin = User::factory()->create();
        $admin->assignRole('Superadmin');

        $this->actingAs($admin)
            ->get(route('learning-preparation.index'))
            ->assertOk();
    }
}
