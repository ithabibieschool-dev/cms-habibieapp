<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\InventoryItem;
use App\Models\Room;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use App\Services\InventoryService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class InventoryManagementTest extends TestCase
{
    use RefreshDatabase;

    protected Room $labRoom;
    protected Employee $teacher;
    protected Student $student;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->labRoom = Room::create([
            'name' => 'Lab Komputer & Robotik',
            'code' => 'LAB-KOM-01',
            'type' => 'laboratorium',
            'building' => 'Gedung Sains Lt. 2',
            'capacity' => 30,
            'is_active' => true,
        ]);

        $this->teacher = Employee::create([
            'nip' => '198901012019031001',
            'name' => 'Budi Hartono, S.Kom.',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $grade->id,
            'name' => '10-RPL-1',
            'capacity' => 30,
        ]);

        $this->student = Student::create([
            'name' => 'Reza Rahadian',
            'gender' => 'L',
            'nis' => '2026001',
            'nisn' => '0091122334',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);
    }

    public function test_can_create_inventory_item_linked_to_room_and_compute_maintenance_reminder(): void
    {
        $service = app(InventoryService::class);

        $item = $service->createItem([
            'code' => 'INV-ELK-001',
            'name' => 'Proyektor Laser Epson EB-L200',
            'category' => 'elektronik_it',
            'brand' => 'Epson',
            'room_id' => $this->labRoom->id,
            'total_quantity' => 5,
            'unit' => 'Unit',
            'condition' => 'baik',
            'acquisition_date' => '2026-01-15',
            'unit_price' => 8500000,
            'maintenance_interval_days' => 90,
            'next_maintenance_date' => now()->subDays(2)->toDateString(), // Overdue
            'notes' => 'Digunakan untuk praktikum multimedia',
        ]);

        $this->assertEquals(5, $item->total_quantity);
        $this->assertEquals(5, $item->available_quantity);
        $this->assertEquals($this->labRoom->id, $item->room_id);

        $reminders = $service->getMaintenanceReminders();
        $this->assertCount(1, $reminders);
        $this->assertEquals('overdue', $reminders[0]['urgency']);
        $this->assertEquals($item->id, $reminders[0]['id']);
    }

    public function test_borrowing_and_returning_inventory_item_updates_available_stock_for_employee_and_student(): void
    {
        $service = app(InventoryService::class);

        $item = $service->createItem([
            'code' => 'INV-LAB-010',
            'name' => 'Kit Arduino & Sensor IoT',
            'category' => 'alat_lab',
            'room_id' => $this->labRoom->id,
            'total_quantity' => 5,
            'unit' => 'Set',
            'condition' => 'baik',
        ]);

        // 1. Pinjam 2 set oleh Guru
        $teacherLoan = $service->borrowItem([
            'inventory_item_id' => $item->id,
            'borrower_type' => 'pegawai',
            'employee_id' => $this->teacher->id,
            'quantity' => 2,
            'purpose' => 'Praktikum IoT Kelas 10',
            'loan_date' => '2026-10-29',
            'due_date' => '2026-11-05',
        ]);

        $item->refresh();
        $this->assertEquals(3, $item->available_quantity);
        $this->assertEquals('dipinjam', $teacherLoan->status);
        $this->assertEquals($this->teacher->name, $teacherLoan->borrower_name);

        // 2. Pinjam melebihi stok yang tersedia (4 > 3) harus ditolak
        $this->expectException(ValidationException::class);
        $service->borrowItem([
            'inventory_item_id' => $item->id,
            'borrower_type' => 'siswa',
            'student_id' => $this->student->id,
            'quantity' => 4,
            'purpose' => 'Lomba Robotik',
            'loan_date' => '2026-10-29',
            'due_date' => '2026-11-02',
        ]);
    }

    public function test_can_borrow_for_student_and_return_item_restoring_stock(): void
    {
        $service = app(InventoryService::class);

        $item = $service->createItem([
            'code' => 'INV-BUK-005',
            'name' => 'Ensiklopedia Sains Terapan',
            'category' => 'buku_referensi',
            'room_id' => $this->labRoom->id,
            'total_quantity' => 4,
            'unit' => 'Eksemplar',
            'condition' => 'baik',
        ]);

        $studentLoan = $service->borrowItem([
            'inventory_item_id' => $item->id,
            'borrower_type' => 'siswa',
            'student_id' => $this->student->id,
            'quantity' => 2,
            'purpose' => 'Referensi Karya Ilmiah',
            'loan_date' => '2026-10-29',
            'due_date' => '2026-11-03',
        ]);

        $item->refresh();
        $this->assertEquals(2, $item->available_quantity);
        $this->assertStringContainsString('Reza Rahadian', $studentLoan->borrower_name);

        // Kembalikan barang
        $returnedLoan = $service->returnItem($studentLoan, [
            'return_condition' => 'baik',
            'return_notes' => 'Dikembalikan lengkap tepat waktu',
        ]);

        $item->refresh();
        $this->assertEquals(4, $item->available_quantity);
        $this->assertEquals('dikembalikan', $returnedLoan->status);
        $this->assertNotNull($returnedLoan->returned_at);
    }

    public function test_recording_maintenance_updates_item_condition_and_next_maintenance_date(): void
    {
        $service = app(InventoryService::class);

        $item = $service->createItem([
            'code' => 'INV-ELK-009',
            'name' => 'AC Split Daikin 2 PK',
            'category' => 'furnitur_sarpras',
            'room_id' => $this->labRoom->id,
            'total_quantity' => 2,
            'unit' => 'Unit',
            'condition' => 'rusak_ringan',
            'maintenance_interval_days' => 90,
        ]);

        $maintenance = $service->recordMaintenance([
            'inventory_item_id' => $item->id,
            'maintenance_date' => '2026-10-29',
            'maintenance_type' => 'rutin',
            'technician_name' => 'CV Teknik Dingin Sejahtera',
            'cost' => 350000,
            'condition_after' => 'baik',
            'description' => 'Cuci evaporator, tambah freon, dan pembersihan filter udara.',
        ]);

        $item->refresh();
        $this->assertEquals('baik', $item->condition);
        $this->assertEquals('2026-10-29', $item->last_maintenance_date?->format('Y-m-d'));
        $this->assertEquals('2027-01-27', $item->next_maintenance_date?->format('Y-m-d'));
        $this->assertEquals('2027-01-27', $maintenance->next_maintenance_date?->format('Y-m-d'));
    }

    public function test_http_endpoints_for_inventory_crud_loan_and_maintenance(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Superadmin');

        // 1. Create inventory item via POST /inventories
        $this->actingAs($admin)->post(route('inventories.store'), [
            'code' => 'INV-LAB-900',
            'name' => 'Mikroskop Binokuler Olympus',
            'category' => 'alat_lab',
            'brand' => 'Olympus',
            'room_id' => $this->labRoom->id,
            'total_quantity' => 10,
            'unit' => 'Unit',
            'condition' => 'baik',
            'maintenance_interval_days' => 180,
        ])->assertRedirect();

        $item = InventoryItem::where('code', 'INV-LAB-900')->firstOrFail();

        // 2. Borrow item via POST /inventories/loans
        $this->actingAs($admin)->post(route('inventories.loans.store'), [
            'inventory_item_id' => $item->id,
            'borrower_type' => 'pegawai',
            'employee_id' => $this->teacher->id,
            'quantity' => 3,
            'purpose' => 'Praktikum Biologi Sel',
            'loan_date' => '2026-10-29',
            'due_date' => '2026-10-30',
        ])->assertRedirect();

        $item->refresh();
        $this->assertEquals(7, $item->available_quantity);

        $loan = $item->loans()->firstOrFail();

        // 3. Return item via PATCH /inventories/loans/{loan}/return
        $this->actingAs($admin)->patch(route('inventories.loans.return', $loan->id), [
            'return_condition' => 'baik',
            'return_notes' => 'Lensa bersih dan lengkap',
        ])->assertRedirect();

        $item->refresh();
        $this->assertEquals(10, $item->available_quantity);

        // 4. Record maintenance via POST /inventories/maintenances
        $this->actingAs($admin)->post(route('inventories.maintenances.store'), [
            'inventory_item_id' => $item->id,
            'maintenance_date' => '2026-10-29',
            'maintenance_type' => 'kalibrasi',
            'technician_name' => 'Teknisi Lab Sains',
            'cost' => 150000,
            'condition_after' => 'baik',
            'description' => 'Kalibrasi lensa objektif dan pembersihan jamur optik',
        ])->assertRedirect();

        $this->assertDatabaseHas('inventory_maintenances', [
            'inventory_item_id' => $item->id,
            'maintenance_type' => 'kalibrasi',
        ]);
    }
}

