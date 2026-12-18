<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\Extracurricular;
use App\Models\ExtracurricularMember;
use App\Models\InventoryItem;
use App\Models\InventoryLoan;
use App\Models\Semester;
use App\Models\Student;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InventoryAndExtracurricularFormRequestTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->admin = User::factory()->create();
        $this->admin->assignRole('Superadmin');
    }

    public function test_inventory_form_requests_validate_and_persist(): void
    {
        $invalid = $this->actingAs($this->admin)->post(route('inventories.store'), []);
        $invalid->assertSessionHasErrors(['code', 'name', 'category', 'total_quantity', 'unit', 'condition']);

        $storeRes = $this->actingAs($this->admin)->post(route('inventories.store'), [
            'code' => 'INV-001',
            'name' => 'Proyektor Epson',
            'category' => 'elektronik_it',
            'total_quantity' => 3,
            'unit' => 'unit',
            'condition' => 'baik',
        ]);
        $storeRes->assertRedirect();
        $storeRes->assertSessionHasNoErrors();

        $item = InventoryItem::firstOrFail();

        $updateRes = $this->actingAs($this->admin)->put(route('inventories.update', $item->id), [
            'code' => 'INV-001',
            'name' => 'Proyektor Epson HD',
            'category' => 'elektronik_it',
            'total_quantity' => 4,
            'unit' => 'unit',
            'condition' => 'baik',
        ]);
        $updateRes->assertRedirect();
        $this->assertEquals('Proyektor Epson HD', $item->fresh()->name);

        $employee = Employee::create([
            'nip' => 'EMP-901',
            'name' => 'Guru Piket',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'join_date' => '2025-01-01',
        ]);

        $loanRes = $this->actingAs($this->admin)->post(route('inventories.loans.store'), [
            'inventory_item_id' => $item->id,
            'borrower_type' => 'pegawai',
            'employee_id' => $employee->id,
            'quantity' => 1,
            'purpose' => 'Presentasi Kelas',
            'loan_date' => '2026-12-09',
            'due_date' => '2026-12-10',
        ]);
        $loanRes->assertRedirect();
        $loan = InventoryLoan::firstOrFail();

        $returnRes = $this->actingAs($this->admin)->patch(route('inventories.loans.return', $loan->id), [
            'return_condition' => 'baik',
            'return_notes' => 'Kembali utuh',
        ]);
        $returnRes->assertRedirect();

        $maintRes = $this->actingAs($this->admin)->post(route('inventories.maintenances.store'), [
            'inventory_item_id' => $item->id,
            'maintenance_date' => '2026-12-09',
            'maintenance_type' => 'rutin',
            'condition_after' => 'baik',
            'description' => 'Pembersihan lensa',
        ]);
        $maintRes->assertRedirect();
    }

    public function test_extracurricular_form_requests_validate_and_persist(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $semester = Semester::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'Ganjil',
            'semester_number' => 1,
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $student = Student::create([
            'name' => 'Siswa Ekskul',
            'gender' => 'L',
            'nis' => '88001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $invalid = $this->actingAs($this->admin)->post(route('extracurriculars.store'), []);
        $invalid->assertSessionHasErrors(['name', 'category', 'quota', 'billing_type']);

        $storeRes = $this->actingAs($this->admin)->post(route('extracurriculars.store'), [
            'name' => 'Robotik',
            'category' => 'sains',
            'quota' => 20,
            'billing_type' => 'gratis',
            'fee_amount' => 50000,
        ]);
        $storeRes->assertRedirect();

        $club = Extracurricular::firstOrFail();
        $this->assertEquals(0, (float) $club->fee_amount);

        $memberRes = $this->actingAs($this->admin)->post(route('extracurriculars.members.store', $club->id), [
            'student_id' => $student->id,
            'semester_id' => $semester->id,
        ]);
        $memberRes->assertRedirect();

        $member = ExtracurricularMember::firstOrFail();

        $evalRes = $this->actingAs($this->admin)->patch(route('extracurriculars.members.evaluate', $member->id), [
            'predicate' => 'A',
            'achievement_notes' => 'Juara 1',
        ]);
        $evalRes->assertRedirect();

        $attRes = $this->actingAs($this->admin)->post(route('extracurriculars.attendances.store', $club->id), [
            'semester_id' => $semester->id,
            'date' => '2026-12-09',
            'topic' => 'Pengenalan Sensor',
            'attendances' => [
                ['student_id' => $student->id, 'status' => 'hadir', 'notes' => 'Aktif'],
            ],
        ]);
        $attRes->assertRedirect();
    }
}
