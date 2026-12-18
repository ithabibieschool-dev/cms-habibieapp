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
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class StudentReRegistrationHttpTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected User $principalUser;
    protected User $unauthorizedUser;
    protected AcademicYear $yearOld;
    protected AcademicYear $yearNew;
    protected SchoolBranch $branch;
    protected SchoolClass $classOld;
    protected SchoolClass $classNew;
    protected Student $student;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        // Setup permissions
        Permission::findOrCreate('re_registration.view');
        Permission::findOrCreate('re_registration.manage');
        Permission::findOrCreate('re_registration.dispensation');
        Permission::findOrCreate('re_registration.assign');
        Permission::findOrCreate('finance.approve');

        $adminRole = Role::findOrCreate('admin');
        $adminRole->givePermissionTo([
            're_registration.view',
            're_registration.manage',
            're_registration.dispensation',
            're_registration.assign',
            'finance.approve',
        ]);

        $kepsekRole = Role::findOrCreate('kepala_sekolah');
        $kepsekRole->givePermissionTo([
            're_registration.view',
            're_registration.manage',
            'finance.approve',
        ]);

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole($adminRole);

        $this->principalUser = User::factory()->create();
        $this->principalUser->assignRole($kepsekRole);

        $this->unauthorizedUser = User::factory()->create();

        $this->branch = SchoolBranch::firstOrCreate(['code' => 'PST'], ['name' => 'Kampus Pusat', 'type' => 'pusat']);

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
            'capacity' => 30,
        ]);

        $this->student = Student::create([
            'school_branch_id' => $this->branch->id,
            'current_class_id' => $this->classOld->id,
            'nis' => 'NIS-888',
            'name' => 'Bilal Arkananta',
            'gender' => 'L',
            'status' => 'aktif',
        ]);

        ClassEnrollment::create([
            'school_class_id' => $this->classOld->id,
            'academic_year_id' => $this->yearOld->id,
            'student_id' => $this->student->id,
            'status' => 'aktif',
        ]);
    }

    public function test_unauthorized_user_cannot_access_re_registration(): void
    {
        $response = $this->actingAs($this->unauthorizedUser)
            ->get(route('student-re-registrations.index'));

        $response->assertForbidden();
    }

    public function test_authorized_user_can_view_re_registration_index(): void
    {
        $response = $this->actingAs($this->adminUser)
            ->get(route('student-re-registrations.index', [
                'from_year_id' => $this->yearOld->id,
                'to_year_id' => $this->yearNew->id,
                'per_page' => 25,
            ]));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Academic/ReRegistration/Index')
            ->has('reRegistrations.data')
            ->where('filters.per_page', '25')
        );
    }

    public function test_can_initiate_re_registration_via_http(): void
    {
        $response = $this->actingAs($this->adminUser)
            ->post(route('student-re-registrations.initiate'), [
                'from_academic_year_id' => $this->yearOld->id,
                'to_academic_year_id' => $this->yearNew->id,
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('student_re_registrations', [
            'student_id' => $this->student->id,
            'to_academic_year_id' => $this->yearNew->id,
            'financial_status' => 'cleared',
            'registration_status' => 'ready_for_class',
        ]);
    }

    public function test_can_submit_and_approve_dispensation_via_http(): void
    {
        // Beri tagihan hutang pada siswa
        $tariff = FeeTariff::create([
            'academic_year_id' => $this->yearOld->id,
            'grade_level_id' => $this->classOld->grade_level_id,
            'code' => 'SPP-T',
            'fee_type' => 'spp',
            'name' => 'SPP',
            'amount' => 400000,
        ]);

        StudentInvoice::create([
            'invoice_number' => 'INV-TEST-DEBT',
            'title' => 'Tagihan SPP',
            'student_id' => $this->student->id,
            'academic_year_id' => $this->yearOld->id,
            'fee_tariff_id' => $tariff->id,
            'invoice_date' => '2026-05-01',
            'due_date' => '2026-05-10',
            'total_amount' => 400000,
            'paid_amount' => 0,
            'remaining_amount' => 400000,
            'status' => 'unpaid',
        ]);

        $this->actingAs($this->adminUser)
            ->post(route('student-re-registrations.initiate'), [
                'from_academic_year_id' => $this->yearOld->id,
                'to_academic_year_id' => $this->yearNew->id,
            ]);

        $reReg = StudentReRegistration::where('student_id', $this->student->id)->first();
        $this->assertEquals('pending', $reReg->financial_status);

        // Submit Dispensasi dengan upload berkas
        $file = UploadedFile::fake()->create('surat_komitmen_wali.pdf', 200, 'application/pdf');

        $respDisp = $this->actingAs($this->adminUser)
            ->post(route('student-re-registrations.dispensation', $reReg->id), [
                'dispensation_reason' => 'Menunggu pencairan honor bulan depan',
                'dispensation_target_date' => '2026-11-20',
                'dispensation_document' => $file,
            ]);

        $respDisp->assertRedirect();

        $reReg->refresh();
        $this->assertNotNull($reReg->dispensation_document);
        Storage::disk('public')->assertExists($reReg->dispensation_document);

        // Approve dispensasi oleh Kepsek
        $respApprove = $this->actingAs($this->principalUser)
            ->patch(route('student-re-registrations.approve-dispensation', $reReg->id));

        $respApprove->assertRedirect();

        $reReg->refresh();
        $this->assertEquals('dispensation', $reReg->financial_status);
        $this->assertEquals('ready_for_class', $reReg->registration_status);
        $this->assertEquals($this->principalUser->id, $reReg->approved_by);
    }

    public function test_can_assign_class_and_reset_class_via_http(): void
    {
        $this->actingAs($this->adminUser)
            ->post(route('student-re-registrations.initiate'), [
                'from_academic_year_id' => $this->yearOld->id,
                'to_academic_year_id' => $this->yearNew->id,
            ]);

        $reReg = StudentReRegistration::where('student_id', $this->student->id)->first();

        // Assign ke classNew
        $respAssign = $this->actingAs($this->adminUser)
            ->post(route('student-re-registrations.assign-class'), [
                're_registration_ids' => [$reReg->id],
                'to_class_id' => $this->classNew->id,
                'academic_status' => 'naik_kelas',
            ]);

        $respAssign->assertRedirect();

        $reReg->refresh();
        $this->assertEquals('completed', $reReg->registration_status);
        $this->assertEquals($this->classNew->id, $reReg->to_class_id);

        // Reset class
        $respReset = $this->actingAs($this->adminUser)
            ->delete(route('student-re-registrations.reset-class', $reReg->id));

        $respReset->assertRedirect();

        $reReg->refresh();
        $this->assertEquals('ready_for_class', $reReg->registration_status);
        $this->assertNull($reReg->to_class_id);
    }
}

