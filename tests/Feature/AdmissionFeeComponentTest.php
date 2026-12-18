<?php

namespace Tests\Feature;

use App\Models\AdmissionFeeComponent;
use App\Models\CashAccount;
use App\Models\IncomeCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class AdmissionFeeComponentTest extends TestCase
{
    use RefreshDatabase;

    protected User $financeUser;
    protected User $regularUser;
    protected IncomeCategory $incomeCategory;
    protected CashAccount $cashAccount;

    protected function setUp(): void
    {
        parent::setUp();

        // Buat permissions
        Permission::firstOrCreate(['name' => 'fees.manage']);
        Permission::firstOrCreate(['name' => 'admissions.manage']);

        $this->financeUser = User::factory()->create();
        $this->financeUser->givePermissionTo(['fees.manage', 'admissions.manage']);

        $this->regularUser = User::factory()->create();

        $this->cashAccount = CashAccount::create([
            'name' => 'Bank Mandiri Penerimaan Siswa',
            'type' => 'bank',
            'account_number' => '1420019998881',
            'bank_name' => 'Bank Mandiri',
            'opening_balance' => 0,
            'current_balance' => 0,
            'is_active' => true,
        ]);

        $this->incomeCategory = IncomeCategory::create([
            'code' => 'IN-PANGKAL',
            'name' => 'Pemasukan Uang Pangkal Siswa',
            'type' => 'spp_siswa',
            'default_cash_account_id' => $this->cashAccount->id,
            'is_active' => true,
        ]);
    }

    public function test_finance_user_can_view_admission_fee_components_page(): void
    {
        AdmissionFeeComponent::create([
            'code' => 'CMP-PANGKAL-G1',
            'name' => 'Uang Pangkal Gelombang 1',
            'fee_type' => 'entrance_fee',
            'default_amount' => 7500000,
            'billing_cycle' => 'sekali_bayar',
            'installment_eligible' => true,
            'income_category_id' => $this->incomeCategory->id,
            'cash_account_id' => $this->cashAccount->id,
            'is_active' => true,
        ]);

        $response = $this->actingAs($this->financeUser)
            ->get(route('admission-fee-components.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Finance/AdmissionFeeComponent/Index')
            ->has('components.data', 1)
            ->where('components.data.0.code', 'CMP-PANGKAL-G1')
            ->where('stats.total_components', 1)
        );
    }

    public function test_user_without_permission_cannot_access_admission_fee_components(): void
    {
        $response = $this->actingAs($this->regularUser)
            ->get(route('admission-fee-components.index'));

        $response->assertStatus(403);
    }

    public function test_finance_user_can_create_admission_fee_component(): void
    {
        $payload = [
            'code' => 'CMP-SERAGAM',
            'name' => 'Paket Seragam & Atribut Lengkap',
            'fee_type' => 'general',
            'default_amount' => 850000,
            'billing_cycle' => 'sekali_bayar',
            'installment_eligible' => false,
            'income_category_id' => $this->incomeCategory->id,
            'cash_account_id' => $this->cashAccount->id,
            'description' => 'Paket seragam 3 stel dan batik',
            'is_active' => true,
            'sort_order' => 2,
        ];

        $response = $this->actingAs($this->financeUser)
            ->post(route('admission-fee-components.store'), $payload);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('admission_fee_components', [
            'code' => 'CMP-SERAGAM',
            'name' => 'Paket Seragam & Atribut Lengkap',
            'default_amount' => 850000,
            'installment_eligible' => false,
            'income_category_id' => $this->incomeCategory->id,
            'cash_account_id' => $this->cashAccount->id,
        ]);
    }

    public function test_finance_user_can_update_admission_fee_component(): void
    {
        $comp = AdmissionFeeComponent::create([
            'code' => 'CMP-SPP-1',
            'name' => 'SPP Bulan Perdana',
            'fee_type' => 'spp_bulanan',
            'default_amount' => 600000,
            'billing_cycle' => 'bulanan',
            'installment_eligible' => false,
            'income_category_id' => $this->incomeCategory->id,
            'cash_account_id' => $this->cashAccount->id,
            'is_active' => true,
        ]);

        $payload = [
            'code' => 'CMP-SPP-1', // tetep sama tidak kena validasi taken
            'name' => 'SPP Bulan Perdana (Reguler)',
            'fee_type' => 'spp_bulanan',
            'default_amount' => 650000,
            'billing_cycle' => 'bulanan',
            'installment_eligible' => false,
            'income_category_id' => $this->incomeCategory->id,
            'cash_account_id' => $this->cashAccount->id,
            'is_active' => true,
            'sort_order' => 1,
        ];

        $response = $this->actingAs($this->financeUser)
            ->put(route('admission-fee-components.update', $comp->id), $payload);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('admission_fee_components', [
            'id' => $comp->id,
            'name' => 'SPP Bulan Perdana (Reguler)',
            'default_amount' => 650000,
        ]);
    }

    public function test_finance_user_can_toggle_and_delete_admission_fee_component(): void
    {
        $comp = AdmissionFeeComponent::create([
            'code' => 'CMP-TEMP',
            'name' => 'Komponen Percobaan',
            'fee_type' => 'general',
            'default_amount' => 100000,
            'billing_cycle' => 'sekali_bayar',
            'installment_eligible' => true,
            'is_active' => true,
        ]);

        // Toggle to inactive
        $this->actingAs($this->financeUser)
            ->patch(route('admission-fee-components.toggle', $comp->id))
            ->assertRedirect();

        $this->assertFalse($comp->fresh()->is_active);

        // Delete
        $this->actingAs($this->financeUser)
            ->delete(route('admission-fee-components.destroy', $comp->id))
            ->assertRedirect();

        $this->assertDatabaseMissing('admission_fee_components', [
            'id' => $comp->id,
        ]);
    }

    public function test_trial_class_index_provides_active_admission_fee_components(): void
    {
        AdmissionFeeComponent::create([
            'code' => 'CMP-ACTIVE',
            'name' => 'Komponen Aktif',
            'fee_type' => 'entrance_fee',
            'default_amount' => 5000000,
            'billing_cycle' => 'sekali_bayar',
            'installment_eligible' => true,
            'income_category_id' => $this->incomeCategory->id,
            'cash_account_id' => $this->cashAccount->id,
            'is_active' => true,
        ]);

        AdmissionFeeComponent::create([
            'code' => 'CMP-INACTIVE',
            'name' => 'Komponen Nonaktif',
            'fee_type' => 'general',
            'default_amount' => 100000,
            'billing_cycle' => 'sekali_bayar',
            'installment_eligible' => false,
            'is_active' => false,
        ]);

        $response = $this->actingAs($this->financeUser)
            ->get(route('trial-classes.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('TrialClass/Index')
            ->has('admissionFeeComponents', 1)
            ->where('admissionFeeComponents.0.code', 'CMP-ACTIVE')
        );
    }
}
