<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\Student;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserAccountLinkingTest extends TestCase
{
    use RefreshDatabase;

    private User $kepalaTu;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->kepalaTu = User::factory()->create(['name' => 'Kepala TU']);
        $this->kepalaTu->assignRole('Kepala TU');
    }

    public function test_can_link_user_to_employee_student_and_parent_children(): void
    {
        $emp1 = Employee::create([
            'name' => 'Ustadz Hasan',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);
        $emp2 = Employee::create([
            'name' => 'Ustadzah Fatimah',
            'gender' => 'P',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $student1 = Student::create([
            'nisn' => '0011223344',
            'name' => 'Ali bin Hasan',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);
        $student2 = Student::create([
            'nisn' => '0011223355',
            'name' => 'Aisyah binti Hasan',
            'gender' => 'P',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        // 1. Buat akun Guru terhubung ke emp1
        $this->actingAs($this->kepalaTu)->post(route('users.store'), [
            'name' => 'Akun Ustadz Hasan',
            'email' => 'hasan@sekolah.sch.id',
            'password' => 'Password123!',
            'role' => 'Guru',
            'employee_id' => $emp1->id,
        ])->assertRedirect();

        $guruUser = User::where('email', 'hasan@sekolah.sch.id')->firstOrFail();
        $this->assertEquals($guruUser->id, $emp1->fresh()->user_id);

        // Pindahkan tautan dari emp1 ke emp2
        $this->actingAs($this->kepalaTu)->put(route('users.update', $guruUser), [
            'name' => 'Akun Ustadzah Fatimah',
            'email' => 'hasan@sekolah.sch.id',
            'role' => 'Guru',
            'employee_id' => $emp2->id,
        ])->assertRedirect();

        $this->assertNull($emp1->fresh()->user_id);
        $this->assertEquals($guruUser->id, $emp2->fresh()->user_id);

        // 2. Buat akun Siswa terhubung ke student1
        $this->actingAs($this->kepalaTu)->post(route('users.store'), [
            'name' => 'Ali bin Hasan',
            'email' => 'ali@sekolah.sch.id',
            'password' => 'Password123!',
            'role' => 'Siswa',
            'student_id' => $student1->id,
        ])->assertRedirect();

        $studentUser = User::where('email', 'ali@sekolah.sch.id')->firstOrFail();
        $this->assertEquals($studentUser->id, $student1->fresh()->user_id);

        // 3. Buat akun Orang Tua terhubung ke student1 & student2
        $this->actingAs($this->kepalaTu)->post(route('users.store'), [
            'name' => 'Wali Murid Hasan',
            'email' => 'wali@sekolah.sch.id',
            'password' => 'Password123!',
            'role' => 'Orang Tua',
            'child_student_ids' => [$student1->id, $student2->id],
        ])->assertRedirect();

        $parentUser = User::where('email', 'wali@sekolah.sch.id')->firstOrFail();
        $this->assertCount(2, $parentUser->children()->get());

        // 4. Halaman /users mengembalikan relasi employee, student, children
        $this->actingAs($this->kepalaTu)->get(route('users.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('System/Users/Index')
                ->has('linkableEmployees', 2)
                ->has('linkableStudents', 2)
            );
    }
}
