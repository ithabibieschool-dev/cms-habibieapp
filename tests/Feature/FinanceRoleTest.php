<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class FinanceRoleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_bagian_keuangan_role_is_seeded_with_expected_permissions(): void
    {
        $role = Role::findByName('Bagian Keuangan');

        $this->assertNotNull($role);
        $expectedPermissions = [
            'fees.manage',
            'payments.view',
            'payments.record',
            'students.view',
            'staff.view',
            'staff.attendance',
            'admissions.view',
            'admissions.manage',
        ];

        foreach ($expectedPermissions as $perm) {
            $this->assertTrue($role->hasPermissionTo($perm), "Role missing permission: {$perm}");
        }
    }

    public function test_user_with_bagian_keuangan_role_can_access_dashboard_and_finance_routes(): void
    {
        $financeUser = User::factory()->create([
            'name' => 'Staf Keuangan',
            'email' => 'keuangan@sekolah.sch.id',
        ]);
        $financeUser->assignRole('Bagian Keuangan');

        // Can access dashboard with admin data loaded
        $response = $this->actingAs($financeUser)->get(route('dashboard'));
        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('primaryRole', 'Admin')
            ->has('dashboardData.admin')
        );

        // Can access Billing / SPP
        $responseBilling = $this->actingAs($financeUser)->get(route('billing.index'));
        $responseBilling->assertOk();

        // Can access Cash Book
        $responseCash = $this->actingAs($financeUser)->get(route('cash-book.index'));
        $responseCash->assertOk();

        // Can access Payroll
        $responsePayroll = $this->actingAs($financeUser)->get(route('payroll.index'));
        $responsePayroll->assertOk();

        // Can access Fee Tariffs
        $responseTariff = $this->actingAs($financeUser)->get(route('fee-tariffs.index'));
        $responseTariff->assertOk();

        // Can access Admission Fee Components
        $responseAdmissionFees = $this->actingAs($financeUser)->get(route('admission-fee-components.index'));
        $responseAdmissionFees->assertOk();

        // Can access Candidate Students & Admissions
        $responseCandidates = $this->actingAs($financeUser)->get(route('candidates.index'));
        $responseCandidates->assertOk();
    }

    public function test_admin_can_create_user_with_bagian_keuangan_role(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Admin');

        $payload = [
            'name' => 'Bendahara Sekolah',
            'email' => 'bendahara@sekolah.sch.id',
            'password' => 'Password123!',
            'role' => 'Bagian Keuangan',
        ];

        $response = $this->actingAs($admin)->post(route('users.store'), $payload);
        $response->assertRedirect();

        $createdUser = User::where('email', 'bendahara@sekolah.sch.id')->first();
        $this->assertNotNull($createdUser);
        $this->assertTrue($createdUser->hasRole('Bagian Keuangan'));
    }
}
