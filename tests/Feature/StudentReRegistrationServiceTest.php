<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\ClassEnrollment;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\StudentReRegistration;
use App\Models\User;
use App\Services\StudentReRegistrationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class StudentReRegistrationServiceTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected User $principalUser;
    protected AcademicYear $yearOld;
    protected AcademicYear $yearNew;
    protected SchoolBranch $branch;
    protected SchoolClass $classOld;
    protected SchoolClass $classNew;
    protected Student $studentClean;
    protected Student $studentDebt;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        $this->branch = SchoolBranch::firstOrCreate(['code' => 'PST'], ['name' => 'Kampus Pusat', 'type' => 'pusat']);
        $this->adminUser = User::factory()->create(['name' => 'Admin TU']);
        $this->principalUser = User::factory()->create(['name' => 'Kepala Sekolah']);

        $this->yearOld = AcademicYear::create([
            'name' => '2025/2026',
            'start_date' => '2025-07-14',
            'end_date' => '2026-06-25',
            'is_active' => true,
        ]);

        $this->yearNew = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-26',
            'end_date' => '2027-06-26',
            'is_active' => false,
        ]);

        $grade10 = GradeLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $grade11 = GradeLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Kelas 11',
            'level_number' => 11,
        ]);

        $this->classOld = SchoolClass::create([
            'academic_year_id' => $this->yearOld->id,
            'grade_level_id' => $grade10->id,
            'name' => '10-IPA-1',
            'capacity' => 30,
        ]);

        $this->classNew = SchoolClass::create([
            'academic_year_id' => $this->yearNew->id,
            'grade_level_id' => $grade11->id,
            'name' => '11-IPA-1',
            'capacity' => 2, // sengaja kecil untuk menguji kapasitas
        ]);

        // Siswa 1: Bebas tunggakan
        $this->studentClean = Student::create([
            'school_branch_id' => $this->branch->id,
            'current_class_id' => $this->classOld->id,
            'nis' => 'NIS-001',
            'name' => 'Ahmad Lunas',
            'gender' => 'L',
            'status' => 'aktif',
        ]);

        ClassEnrollment::create([
            'school_class_id' => $this->classOld->id,
            'academic_year_id' => $this->yearOld->id,
            'student_id' => $this->studentClean->id,
            'status' => 'aktif',
        ]);

        // Siswa 2: Memiliki tunggakan
        $this->studentDebt = Student::create([
            'school_branch_id' => $this->branch->id,
            'current_class_id' => $this->classOld->id,
            'nis' => 'NIS-002',
            'name' => 'Budi Nunggak',
            'gender' => 'L',
            'status' => 'aktif',
        ]);

        ClassEnrollment::create([
            'school_class_id' => $this->classOld->id,
            'academic_year_id' => $this->yearOld->id,
            'student_id' => $this->studentDebt->id,
            'status' => 'aktif',
        ]);

        $tariff = FeeTariff::create([
            'academic_year_id' => $this->yearOld->id,
            'grade_level_id' => $grade10->id,
            'code' => 'SPP-10',
            'fee_type' => 'spp',
            'name' => 'SPP Bulanan',
            'amount' => 500000,
        ]);

        // Buat tagihan belum lunas untuk siswa 2
        StudentInvoice::create([
            'invoice_number' => 'INV-TEST-001',
            'title' => 'Tagihan SPP Mei 2026',
            'student_id' => $this->studentDebt->id,
            'academic_year_id' => $this->yearOld->id,
            'fee_tariff_id' => $tariff->id,
            'invoice_date' => '2026-05-01',
            'due_date' => '2026-05-10',
            'total_amount' => 500000,
            'paid_amount' => 0,
            'remaining_amount' => 500000,
            'status' => 'unpaid',
        ]);
    }

    public function test_initiate_re_registration_audits_financial_clearance_automatically(): void
    {
        $service = app(StudentReRegistrationService::class);
        $result = $service->initiateReRegistration($this->yearOld->id, $this->yearNew->id);

        $this->assertCount(2, $result);

        // Siswa lunas harus langsung ready for class
        $cleanRecord = StudentReRegistration::where('student_id', $this->studentClean->id)->first();
        $this->assertNotNull($cleanRecord);
        $this->assertEquals('cleared', $cleanRecord->financial_status);
        $this->assertEquals('ready_for_class', $cleanRecord->registration_status);
        $this->assertEquals(0, $cleanRecord->unpaid_invoices_count);
        $this->assertEquals(0, (float) $cleanRecord->total_arrears_amount);

        // Siswa berhutang harus berstatus pending dan draft
        $debtRecord = StudentReRegistration::where('student_id', $this->studentDebt->id)->first();
        $this->assertNotNull($debtRecord);
        $this->assertEquals('pending', $debtRecord->financial_status);
        $this->assertEquals('draft', $debtRecord->registration_status);
        $this->assertEquals(1, $debtRecord->unpaid_invoices_count);
        $this->assertEquals(500000.0, (float) $debtRecord->total_arrears_amount);
    }

    public function test_cannot_assign_class_if_student_is_pending_arrears(): void
    {
        $service = app(StudentReRegistrationService::class);
        $service->initiateReRegistration($this->yearOld->id, $this->yearNew->id);

        $debtRecord = StudentReRegistration::where('student_id', $this->studentDebt->id)->first();

        $this->expectException(ValidationException::class);

        $service->assignClass([$debtRecord->id], $this->classNew->id, 'naik_kelas', $this->adminUser->id);
    }

    public function test_can_submit_dispensation_and_approve_to_ready_for_class(): void
    {
        $service = app(StudentReRegistrationService::class);
        $service->initiateReRegistration($this->yearOld->id, $this->yearNew->id);

        $debtRecord = StudentReRegistration::where('student_id', $this->studentDebt->id)->first();

        $file = UploadedFile::fake()->create('surat_perjanjian_wali.pdf', 300, 'application/pdf');

        $updated = $service->submitDispensation($debtRecord, [
            'dispensation_reason' => 'Orang tua menunggu gaji akhir bulan',
            'dispensation_target_date' => '2026-11-28',
            'notes' => 'Komitmen bayar via transfer',
        ], $file, $this->adminUser->id);

        $this->assertNotNull($updated->dispensation_document);
        Storage::disk('public')->assertExists($updated->dispensation_document);

        // Setelah diajukan, pejabat kepsek menyetujui dispensasi
        $approved = $service->approveDispensation($updated, $this->principalUser->id);

        $this->assertEquals('dispensation', $approved->financial_status);
        $this->assertEquals('ready_for_class', $approved->registration_status);
        $this->assertEquals($this->principalUser->id, $approved->approved_by);
        $this->assertNotNull($approved->approved_at);
    }

    public function test_can_assign_class_and_record_class_enrollment_when_ready(): void
    {
        $service = app(StudentReRegistrationService::class);
        $service->initiateReRegistration($this->yearOld->id, $this->yearNew->id);

        $cleanRecord = StudentReRegistration::where('student_id', $this->studentClean->id)->first();

        $assigned = $service->assignClass([$cleanRecord->id], $this->classNew->id, 'naik_kelas', $this->adminUser->id);

        $this->assertEquals(1, $assigned['assigned_count']);

        // Verifikasi student record
        $this->studentClean->refresh();
        $this->assertEquals($this->classNew->id, $this->studentClean->current_class_id);

        // Verifikasi class_enrollments
        $this->assertDatabaseHas('class_enrollments', [
            'student_id' => $this->studentClean->id,
            'school_class_id' => $this->classNew->id,
            'academic_year_id' => $this->yearNew->id,
            'status' => 'aktif',
        ]);

        $cleanRecord->refresh();
        $this->assertEquals('completed', $cleanRecord->registration_status);
        $this->assertEquals($this->classNew->id, $cleanRecord->to_class_id);
        $this->assertNotNull($cleanRecord->completed_at);
    }

    public function test_assign_class_validates_class_capacity_overflow(): void
    {
        $service = app(StudentReRegistrationService::class);
        $service->initiateReRegistration($this->yearOld->id, $this->yearNew->id);

        // Siswa 3 dan 4 juga bersih
        $student3 = Student::create([
            'school_branch_id' => $this->branch->id,
            'current_class_id' => $this->classOld->id,
            'nis' => 'NIS-003',
            'name' => 'Siswa Tiga',
            'gender' => 'P',
            'status' => 'aktif',
        ]);
        $student4 = Student::create([
            'school_branch_id' => $this->branch->id,
            'current_class_id' => $this->classOld->id,
            'nis' => 'NIS-004',
            'name' => 'Siswa Empat',
            'gender' => 'L',
            'status' => 'aktif',
        ]);

        $service->initiateReRegistration($this->yearOld->id, $this->yearNew->id);

        $rec1 = StudentReRegistration::where('student_id', $this->studentClean->id)->first();
        $rec3 = StudentReRegistration::where('student_id', $student3->id)->first();
        $rec4 = StudentReRegistration::where('student_id', $student4->id)->first();

        // classNew kapasitas hanya 2, jika mencoba assign 3 siswa sekaligus harus ditolak
        $this->expectException(ValidationException::class);

        $service->assignClass([$rec1->id, $rec3->id, $rec4->id], $this->classNew->id, 'naik_kelas', $this->adminUser->id);
    }

    public function test_get_dashboard_stats(): void
    {
        $service = app(StudentReRegistrationService::class);
        $service->initiateReRegistration($this->yearOld->id, $this->yearNew->id);

        $stats = $service->getDashboardStats($this->yearOld->id, $this->yearNew->id);

        $this->assertEquals(2, $stats['total_students']);
        $this->assertEquals(1, $stats['cleared_count']);
        $this->assertEquals(1, $stats['pending_count']);
        $this->assertEquals(0, $stats['dispensation_count']);
        $this->assertEquals(0, $stats['completed_count']);
    }
}
