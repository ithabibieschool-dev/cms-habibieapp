<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AcademicMasterEnhancementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_academic_page_renders_classes_with_student_occupancy(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $teacherUser = User::factory()->create();
        $teacher = Employee::create([
            'user_id' => $teacherUser->id,
            'nip' => 'TCH001',
            'name' => 'Siti Rohmah, M.Pd',
            'gender' => 'P',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $class = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $teacher->id,
            'name' => '10-MIPA-1',
            'capacity' => 30,
        ]);

        // Create 2 students in this class
        Student::create([
            'current_class_id' => $class->id,
            'name' => 'Budi Santoso',
            'gender' => 'L',
            'birth_date' => '2010-01-01',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        Student::create([
            'current_class_id' => $class->id,
            'name' => 'Anisa Rahma',
            'gender' => 'P',
            'birth_date' => '2010-02-02',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($admin)->get(route('academic.index', ['academic_year_id' => $academicYear->id]));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Academic/Index')
            ->has('classes', 1, fn (Assert $c) => $c
                ->where('name', '10-MIPA-1')
                ->where('students_count', 2)
                ->where('active_students_count', 2)
                ->has('enrolled_students', 2)
                ->etc()
            )
        );
    }

    public function test_can_update_academic_year(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => false,
        ]);

        $response = $this->actingAs($admin)->put(route('academic.years.update', $academicYear->id), [
            'name' => '2026/2027 Revisi',
            'start_date' => '2026-07-15',
            'end_date' => '2027-07-14',
            'is_active' => false,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('academic_years', [
            'id' => $academicYear->id,
            'name' => '2026/2027 Revisi',
            'start_date' => '2026-07-15',
            'end_date' => '2027-07-14',
        ]);
    }

    public function test_cannot_delete_active_academic_year(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027 Aktif',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)->delete(route('academic.years.destroy', $academicYear->id));

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $this->assertDatabaseHas('academic_years', [
            'id' => $academicYear->id,
        ]);
    }

    public function test_cannot_delete_academic_year_with_classes(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        $academicYear = AcademicYear::create([
            'name' => '2024/2025 Lampau',
            'start_date' => '2024-07-01',
            'end_date' => '2025-06-30',
            'is_active' => false,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 11',
            'level_number' => 11,
        ]);

        SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => '11-IPS-1',
            'capacity' => 30,
        ]);

        $response = $this->actingAs($admin)->delete(route('academic.years.destroy', $academicYear->id));

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $this->assertDatabaseHas('academic_years', [
            'id' => $academicYear->id,
        ]);
    }

    public function test_can_delete_empty_inactive_academic_year(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        $academicYear = AcademicYear::create([
            'name' => '2029/2030 Kosong',
            'start_date' => '2029-07-01',
            'end_date' => '2030-06-30',
            'is_active' => false,
        ]);

        $response = $this->actingAs($admin)->delete(route('academic.years.destroy', $academicYear->id));

        $response->assertRedirect(route('academic.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseMissing('academic_years', [
            'id' => $academicYear->id,
        ]);
    }

    public function test_can_update_semester_dates(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $semester = Semester::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'Semester Ganjil',
            'semester_number' => 1,
            'is_active' => true,
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-15',
        ]);

        $response = $this->actingAs($admin)->put(route('academic.semesters.update', $semester->id), [
            'name' => 'Semester 1 (Ganjil)',
            'start_date' => '2026-07-15',
            'end_date' => '2026-12-20',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('semesters', [
            'id' => $semester->id,
            'name' => 'Semester 1 (Ganjil)',
            'start_date' => '2026-07-15',
            'end_date' => '2026-12-20',
        ]);
    }

    public function test_can_create_and_update_grade_level(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        // Create
        $response = $this->actingAs($admin)->post(route('academic.grade-levels.store'), [
            'name' => 'Tingkat 13 Spesialis',
            'level_number' => 13,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('grade_levels', [
            'name' => 'Tingkat 13 Spesialis',
            'level_number' => 13,
        ]);

        $gradeLevel = GradeLevel::where('level_number', 13)->first();

        // Update
        $response = $this->actingAs($admin)->put(route('academic.grade-levels.update', $gradeLevel->id), [
            'name' => 'Tingkat 13 Matrikulasi',
            'level_number' => 13,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('grade_levels', [
            'id' => $gradeLevel->id,
            'name' => 'Tingkat 13 Matrikulasi',
        ]);
    }

    public function test_cannot_delete_grade_level_with_classes(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Tingkat 11',
            'level_number' => 11,
        ]);

        SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => '11-IPA-1',
            'capacity' => 30,
        ]);

        $response = $this->actingAs($admin)->delete(route('academic.grade-levels.destroy', $gradeLevel->id));

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $this->assertDatabaseHas('grade_levels', [
            'id' => $gradeLevel->id,
        ]);
    }

    public function test_can_delete_unused_grade_level(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        $gradeLevel = GradeLevel::create([
            'name' => 'Tingkat Sementara',
            'level_number' => 99,
        ]);

        $response = $this->actingAs($admin)->delete(route('academic.grade-levels.destroy', $gradeLevel->id));

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseMissing('grade_levels', [
            'id' => $gradeLevel->id,
        ]);
    }

    public function test_can_clone_classes_from_source_academic_year(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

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

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $teacherUser = User::factory()->create();
        $teacher = Employee::create([
            'user_id' => $teacherUser->id,
            'nip' => 'TCH099',
            'name' => 'Ahmad Subardjo, M.Pd',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        SchoolClass::create([
            'academic_year_id' => $sourceYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $teacher->id,
            'name' => '10-IPA-1',
            'capacity' => 32,
        ]);

        SchoolClass::create([
            'academic_year_id' => $sourceYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $teacher->id,
            'name' => '10-IPA-2',
            'capacity' => 30,
        ]);

        // Pre-create 10-IPA-1 in target year with capacity 25 to test 'skip'
        SchoolClass::create([
            'academic_year_id' => $targetYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => '10-IPA-1',
            'capacity' => 25,
        ]);

        // Clone with 'skip' and copy_homeroom_teacher = true
        $response = $this->actingAs($admin)->post(route('academic.classes.clone'), [
            'source_academic_year_id' => $sourceYear->id,
            'target_academic_year_id' => $targetYear->id,
            'copy_homeroom_teacher' => true,
            'on_duplicate' => 'skip',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        // Target year now has 2 classes: 10-IPA-1 (untouched, capacity 25) and 10-IPA-2 (newly cloned, capacity 30, teacher copied)
        $this->assertEquals(2, SchoolClass::where('academic_year_id', $targetYear->id)->count());

        $clonedIpa1 = SchoolClass::where('academic_year_id', $targetYear->id)->where('name', '10-IPA-1')->first();
        $this->assertEquals(25, $clonedIpa1->capacity);

        $clonedIpa2 = SchoolClass::where('academic_year_id', $targetYear->id)->where('name', '10-IPA-2')->first();
        $this->assertNotNull($clonedIpa2);
        $this->assertEquals(30, $clonedIpa2->capacity);
        $this->assertEquals($teacher->id, $clonedIpa2->homeroom_teacher_id);
    }

    public function test_can_clone_classes_with_update_duplicate_option(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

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

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 12',
            'level_number' => 12,
        ]);

        SchoolClass::create([
            'academic_year_id' => $sourceYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => '12-IPA-1',
            'capacity' => 35,
        ]);

        // Pre-create 12-IPA-1 in target year with capacity 20
        SchoolClass::create([
            'academic_year_id' => $targetYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => '12-IPA-1',
            'capacity' => 20,
        ]);

        // Clone with 'update'
        $response = $this->actingAs($admin)->post(route('academic.classes.clone'), [
            'source_academic_year_id' => $sourceYear->id,
            'target_academic_year_id' => $targetYear->id,
            'copy_homeroom_teacher' => false,
            'on_duplicate' => 'update',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $updatedClass = SchoolClass::where('academic_year_id', $targetYear->id)->where('name', '12-IPA-1')->first();
        $this->assertEquals(35, $updatedClass->capacity);
    }

    public function test_cannot_delete_class_with_enrolled_students(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('academic.manage');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $class = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => '10-IPA-1',
            'capacity' => 30,
        ]);

        Student::create([
            'current_class_id' => $class->id,
            'name' => 'Doni Siregar',
            'gender' => 'L',
            'birth_date' => '2010-05-05',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($admin)->delete(route('academic.classes.destroy', $class->id));

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $this->assertDatabaseHas('school_classes', [
            'id' => $class->id,
        ]);
    }
}

