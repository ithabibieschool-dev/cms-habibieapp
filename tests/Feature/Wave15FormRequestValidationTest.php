<?php

namespace Tests\Feature;

use App\Models\AdmissionFeeComponent;
use App\Models\Employee;
use App\Models\IncomingLetter;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Wave15FormRequestValidationTest extends TestCase
{
    use RefreshDatabase;

    protected User $superadmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->superadmin = User::factory()->create([
            'password' => bcrypt('Secret123!'),
        ]);
        $this->superadmin->assignRole('Superadmin');
    }

    public function test_admission_fee_component_and_finance_setting_form_requests(): void
    {
        $this->actingAs($this->superadmin)->post(route('admission-fee-components.store'), [
            'code' => 'PANGKAL-01',
            'name' => 'Uang Pangkal',
            'fee_type' => 'entrance_fee',
            'default_amount' => 5000000,
            'billing_cycle' => 'sekali_bayar',
            'is_active' => true,
        ])->assertRedirect();

        $component = AdmissionFeeComponent::where('code', 'PANGKAL-01')->firstOrFail();

        $this->actingAs($this->superadmin)->put(route('admission-fee-components.update', $component->id), [
            'code' => 'PANGKAL-01',
            'name' => 'Uang Pangkal Revisi',
            'fee_type' => 'entrance_fee',
            'default_amount' => 5500000,
            'billing_cycle' => 'sekali_bayar',
            'is_active' => true,
        ])->assertRedirect();
        $this->assertEquals('Uang Pangkal Revisi', $component->fresh()->name);

        $this->actingAs($this->superadmin)->put(route('finance.settings.update'), [
            'finance_due_date_day' => 10,
            'finance_invoice_prefix' => 'INV',
            'finance_receipt_prefix' => 'KW',
            'finance_treasurer_name' => 'Bendahara Utama',
            'finance_bos_per_student_year' => 1000000,
            'finance_target_collection_rate' => 95,
        ])->assertRedirect();
    }

    public function test_api_portal_login_audit_log_cms_sliders_employee_attendance_and_incoming_letter_form_requests(): void
    {
        $loginInvalid = $this->postJson('/api/v1/auth/login', []);
        $loginInvalid->assertStatus(422)->assertJsonValidationErrors(['email', 'password']);

        $loginValid = $this->postJson('/api/v1/auth/login', [
            'email' => $this->superadmin->email,
            'password' => 'Secret123!',
            'device_name' => 'phpunit',
        ]);
        $loginValid->assertOk()->assertJsonStructure(['token', 'token_type', 'user']);

        $this->actingAs($this->superadmin)->post(route('audit-logs.clear-old'), [
            'days' => 90,
        ])->assertRedirect();

        $this->actingAs($this->superadmin)->post(route('cms.sliders.update'), [
            'sliders' => [
                ['tag' => 'Unggulan', 'title' => 'Sekolah Maju', 'description' => 'Deskripsi singkat', 'is_active' => true],
            ],
        ])->assertRedirect();

        Employee::create([
            'nip' => 'EMP-999',
            'name' => 'Pegawai Aktif',
            'type' => 'staf',
            'employment_status' => 'tetap',
            'join_date' => '2025-01-01',
            'is_active' => true,
        ]);

        $this->actingAs($this->superadmin)->post(route('employee-attendances.mark-all-present'), [
            'date' => '2026-12-09',
            'check_in' => '07:30',
        ])->assertRedirect();

        $letter = IncomingLetter::create([
            'agenda_number' => 'AGD-001',
            'reference_number' => '001/EXT/2026',
            'sender' => 'Dinas Pendidikan',
            'subject' => 'Undangan Rapat',
            'letter_date' => '2026-12-01',
            'received_date' => '2026-12-02',
            'status' => 'diterima',
        ]);

        $this->actingAs($this->superadmin)->patch(route('incoming-letters.disposition', $letter->id), [
            'disposition_to' => 'Wakil Kurikulum',
            'disposition_notes' => 'Mohon ditindaklanjuti',
            'status' => 'didisposisikan',
        ])->assertRedirect();
        $this->assertEquals('didisposisikan', $letter->fresh()->status);
    }
}
