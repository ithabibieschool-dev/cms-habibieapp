<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class KepalaTuStaffAccessTest extends TestCase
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

    public function test_kepala_tu_can_access_employee_schedule_payroll_and_user_management(): void
    {
        $this->actingAs($this->kepalaTu)->get(route('employees.index'))->assertOk();
        $this->actingAs($this->kepalaTu)->get(route('schedules.index'))->assertOk();
        $this->actingAs($this->kepalaTu)->get(route('learning-preparation.index'))->assertOk();
        $this->actingAs($this->kepalaTu)->get(route('payroll.index'))->assertOk();
        $this->actingAs($this->kepalaTu)->get(route('users.index'))->assertOk();

        // Bisa menambah master guru/pegawai baru
        $this->actingAs($this->kepalaTu)->post(route('employees.store'), [
            'name' => 'Ustadz Ahmad',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'gender' => 'L',
        ])->assertRedirect();

        $employee = Employee::where('name', 'Ustadz Ahmad')->firstOrFail();

        // Bisa mengakses profiling kompetensi guru
        $this->actingAs($this->kepalaTu)
            ->get(route('academic.teachers.competencies.show', $employee))
            ->assertOk();

        // Bisa membuat akun login role Guru, tetapi tetap dilarang membuat Superadmin
        $this->actingAs($this->kepalaTu)->post(route('users.store'), [
            'name' => 'Akun Guru Baru',
            'email' => 'guru.baru@example.com',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'role' => 'Guru',
        ])->assertRedirect();

        $this->assertDatabaseHas('users', ['email' => 'guru.baru@example.com']);

        $this->actingAs($this->kepalaTu)->post(route('users.store'), [
            'name' => 'Percobaan Superadmin',
            'email' => 'hack@example.com',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'role' => 'Superadmin',
        ])->assertForbidden();
    }
}
