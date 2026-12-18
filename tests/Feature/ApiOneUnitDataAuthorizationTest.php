<?php

namespace Tests\Feature;

use App\Models\ParentStudent;
use App\Models\Student;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiOneUnitDataAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_unauthenticated_request_is_rejected(): void
    {
        $student = Student::create([
            'name' => 'Siswa A',
            'gender' => 'L',
            'nis' => '10001',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        $this->getJson("/api/v1/one-unit-data/{$student->id}")
            ->assertUnauthorized();
    }

    public function test_student_can_only_access_own_one_unit_data(): void
    {
        $studentUserA = User::factory()->create();
        $studentUserA->assignRole('Siswa');

        $studentA = Student::create([
            'user_id' => $studentUserA->id,
            'name' => 'Siswa A',
            'gender' => 'L',
            'nis' => '10001',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        $studentB = Student::create([
            'name' => 'Siswa B',
            'gender' => 'P',
            'nis' => '10002',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        Sanctum::actingAs($studentUserA);

        $this->getJson("/api/v1/one-unit-data/{$studentA->id}")
            ->assertOk()
            ->assertJsonPath('student.id', $studentA->id);

        $this->getJson("/api/v1/one-unit-data/{$studentB->id}")
            ->assertForbidden();
    }

    public function test_parent_can_only_access_linked_child_one_unit_data(): void
    {
        $parentUser = User::factory()->create();
        $parentUser->assignRole('Orang Tua');

        $childStudent = Student::create([
            'name' => 'Anak Terhubung',
            'gender' => 'L',
            'nis' => '20001',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        $otherStudent = Student::create([
            'name' => 'Siswa Lain',
            'gender' => 'P',
            'nis' => '20002',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        ParentStudent::create([
            'parent_user_id' => $parentUser->id,
            'student_id' => $childStudent->id,
            'relationship' => 'ayah',
            'is_primary' => true,
        ]);

        Sanctum::actingAs($parentUser);

        $this->getJson("/api/v1/one-unit-data/{$childStudent->id}")
            ->assertOk()
            ->assertJsonPath('student.id', $childStudent->id);

        $this->getJson("/api/v1/one-unit-data/{$otherStudent->id}")
            ->assertForbidden();
    }

    public function test_user_without_role_or_permission_cannot_access_one_unit_data(): void
    {
        $randomUser = User::factory()->create();

        $student = Student::create([
            'name' => 'Siswa Target',
            'gender' => 'L',
            'nis' => '30001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        Sanctum::actingAs($randomUser);

        $this->getJson("/api/v1/one-unit-data/{$student->id}")
            ->assertForbidden();
    }

    public function test_authorized_teacher_can_access_student_one_unit_data(): void
    {
        $teacher = User::factory()->create();
        $teacher->assignRole('Guru');

        $student = Student::create([
            'name' => 'Siswa Binaan',
            'gender' => 'P',
            'nis' => '40001',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        Sanctum::actingAs($teacher);

        $this->getJson("/api/v1/one-unit-data/{$student->id}")
            ->assertOk()
            ->assertJsonPath('student.id', $student->id);
    }
}
