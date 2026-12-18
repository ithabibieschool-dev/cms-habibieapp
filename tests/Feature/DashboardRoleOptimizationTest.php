<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardRoleOptimizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_admin_dashboard_initial_load_only_loads_admin_data_eagerly(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Superadmin');

        $response = $this->actingAs($admin)->get(route('dashboard'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('primaryRole', 'Admin')
            ->where('activeRole', 'Admin')
            ->has('dashboardData.admin')
            ->has('dashboardData.admin.total_students')
            ->missing('dashboardData.guru')
            ->missing('dashboardData.karyawan')
            ->missing('dashboardData.orang_tua')
            ->missing('dashboardData.siswa')
        );
    }

    public function test_admin_can_request_teacher_role_on_demand(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Admin');

        $response = $this->actingAs($admin)->get(route('dashboard', ['role' => 'Guru']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('primaryRole', 'Admin')
            ->where('activeRole', 'Guru')
            ->has('dashboardData.guru')
            ->has('dashboardData.guru.my_materials_count')
            ->missing('dashboardData.admin')
            ->missing('dashboardData.karyawan')
            ->missing('dashboardData.orang_tua')
            ->missing('dashboardData.siswa')
        );
    }

    public function test_non_admin_cannot_request_admin_dashboard(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);
        $grade = GradeLevel::create(['name' => 'Kelas 10', 'level_number' => 10]);
        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $grade->id,
            'name' => '10-A',
            'capacity' => 30,
        ]);

        $studentUser = User::factory()->create();
        $studentUser->assignRole('Siswa');

        Student::create([
            'user_id' => $studentUser->id,
            'name' => 'Siswa Mandiri',
            'gender' => 'L',
            'nis' => '5001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);

        // Siswa mencoba meminta role Admin
        $response = $this->actingAs($studentUser)->get(route('dashboard', ['role' => 'Admin']));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('primaryRole', 'Siswa')
            ->where('activeRole', 'Siswa')
            ->has('dashboardData.siswa')
            ->missing('dashboardData.admin')
            ->missing('dashboardData.guru')
        );
    }

    public function test_admin_initial_load_bypasses_heavy_student_overview_queries(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Superadmin');

        $executedQueries = [];
        DB::listen(function ($query) use (&$executedQueries) {
            $executedQueries[] = $query->sql;
        });

        $this->actingAs($admin)->get(route('dashboard'))->assertOk();

        // Pastikan tidak ada query ke tabel individual education plan atau absensi 30 hari portal orang tua
        $iepQueries = array_filter($executedQueries, fn ($sql) => str_contains(strtolower($sql), 'individualized_education_plans'));
        $this->assertEmpty($iepQueries, 'Query IEP tidak boleh dieksekusi saat Admin hanya membuka tab dasbor admin.');
    }
}
