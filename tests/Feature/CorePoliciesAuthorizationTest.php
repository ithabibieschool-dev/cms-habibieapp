<?php

namespace Tests\Feature;

use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CorePoliciesAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_student_policy_blocks_unauthorized_update_and_delete(): void
    {
        $teacher = User::factory()->create();
        $teacher->assignRole('Guru'); // has students.view, NOT students.manage

        $student = Student::create([
            'name' => 'Siswa Uji Policy',
            'gender' => 'L',
            'nis' => '91001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $this->actingAs($teacher)->get(route('students.show', $student->id))->assertOk();
        $this->actingAs($teacher)->put(route('students.update', $student->id), [
            'name' => 'Diubah Guru',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ])->assertForbidden();
        $this->actingAs($teacher)->delete(route('students.destroy', $student->id))->assertForbidden();
    }

    public function test_student_invoice_and_cash_transaction_policies_enforce_permissions(): void
    {
        $viewer = User::factory()->create();
        $viewer->givePermissionTo('payments.view');

        $recorder = User::factory()->create();
        $recorder->givePermissionTo(['payments.view', 'payments.record']);

        $student = Student::create([
            'name' => 'Siswa Tagihan',
            'gender' => 'P',
            'nis' => '91002',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $invoice = StudentInvoice::create([
            'student_id' => $student->id,
            'invoice_number' => 'INV-POL-001',
            'title' => 'SPP Januari',
            'invoice_date' => '2026-12-01',
            'due_date' => '2026-12-10',
            'total_amount' => 500000,
            'paid_amount' => 0,
            'remaining_amount' => 500000,
            'status' => 'belum_bayar',
        ]);

        $account = CashAccount::create([
            'name' => 'Kas Utama Uji',
            'type' => 'tunai',
            'initial_balance' => 1000000,
            'current_balance' => 1000000,
            'is_active' => true,
        ]);

        $tx = CashTransaction::create([
            'transaction_number' => 'TRX-POL-001',
            'cash_account_id' => $account->id,
            'reference_number' => 'REF-POL-001',
            'type' => 'pemasukan',
            'amount' => 100000,
            'transaction_date' => '2026-12-01',
            'description' => 'Uji transaksi',
            'recorded_by' => $recorder->id,
        ]);

        // Viewer boleh melihat cicilan, tapi ditolak saat update/delete invoice atau hapus transaksi kas
        $this->actingAs($viewer)->get(route('billing.installments', $invoice->id))->assertOk();
        $this->actingAs($viewer)->put(route('billing.update', $invoice->id), [
            'title' => 'Diubah Viewer',
            'invoice_date' => '2026-12-01',
            'due_date' => '2026-12-10',
            'total_amount' => 500000,
        ])->assertForbidden();
        $this->actingAs($viewer)->delete(route('billing.destroy', $invoice->id))->assertForbidden();
        $this->actingAs($viewer)->delete(route('cash-book.destroy', $tx->id))->assertForbidden();

        // Recorder dengan payments.record diizinkan oleh Policy untuk update & delete
        $this->actingAs($recorder)->put(route('billing.update', $invoice->id), [
            'title' => 'SPP Januari Revisi',
            'invoice_date' => '2026-12-01',
            'due_date' => '2026-12-10',
            'total_amount' => 550000,
        ])->assertRedirect();

        $this->assertEquals('SPP Januari Revisi', $invoice->fresh()->title);

        $this->actingAs($recorder)->delete(route('billing.destroy', $invoice->id))->assertRedirect();
        $this->actingAs($recorder)->delete(route('cash-book.destroy', $tx->id))->assertRedirect();
    }
}
