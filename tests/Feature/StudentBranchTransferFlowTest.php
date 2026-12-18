<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\ClassEnrollment;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentBranchTransfer;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentBranchTransferFlowTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected SchoolBranch $pusatBranch;
    protected SchoolBranch $dirgantaraBranch;
    protected AcademicYear $academicYear;
    protected GradeLevel $gradeLevel;
    protected SchoolClass $classPusat;
    protected SchoolClass $classDirgantara;
    protected Student $student;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        $this->pusatBranch = SchoolBranch::firstOrCreate(
            ['code' => 'PST'],
            [
                'name' => 'Habibie School Pusat',
                'type' => 'pusat',
                'curriculum_mode' => 'integrated',
                'is_active' => true,
            ]
        );

        $this->dirgantaraBranch = SchoolBranch::create([
            'name' => 'Habibie Dirgantara',
            'code' => 'HBB-DGT',
            'type' => 'cabang_sekolah',
            'curriculum_mode' => 'independent',
            'is_active' => true,
        ]);

        $this->academicYear = AcademicYear::create([
            'name' => '2025/2026',
            'start_date' => '2025-07-01',
            'end_date' => '2026-06-30',
            'is_active' => true,
        ]);

        $this->gradeLevel = GradeLevel::create([
            'name' => 'Tingkat 7',
            'level_number' => 7,
        ]);

        $this->classPusat = SchoolClass::create([
            'school_branch_id' => $this->pusatBranch->id,
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => '7-SMP Pusat',
            'capacity' => 30,
        ]);

        $this->classDirgantara = SchoolClass::create([
            'school_branch_id' => $this->dirgantaraBranch->id,
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => '7-SMP Dirgantara',
            'capacity' => 30,
        ]);

        $this->student = Student::create([
            'school_branch_id' => $this->pusatBranch->id,
            'current_class_id' => $this->classPusat->id,
            'name' => 'Ahmad Fathan Pratama',
            'nisn' => '0091234567',
            'nis' => 'PST-2025-001',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'admission_date' => '2025-07-10',
        ]);

        ClassEnrollment::create([
            'student_id' => $this->student->id,
            'school_class_id' => $this->classPusat->id,
            'academic_year_id' => $this->academicYear->id,
            'status' => 'aktif',
        ]);
    }

    public function test_can_request_branch_transfer(): void
    {
        $response = $this->post(route('student-branch-transfers.store'), [
            'student_id' => $this->student->id,
            'to_branch_id' => $this->dirgantaraBranch->id,
            'to_class_id' => $this->classDirgantara->id,
            'academic_year_id' => $this->academicYear->id,
            'effective_date' => '2026-01-05',
            'reason' => 'Perpindahan domisili orang tua ke Pekanbaru dekat kampus Dirgantara.',
        ]);

        $response->assertSessionHas('success');

        $this->assertDatabaseHas('student_branch_transfers', [
            'student_id' => $this->student->id,
            'from_branch_id' => $this->pusatBranch->id,
            'to_branch_id' => $this->dirgantaraBranch->id,
            'status' => 'menunggu_persetujuan_asal',
        ]);
    }

    public function test_cannot_request_transfer_to_same_branch(): void
    {
        $response = $this->post(route('student-branch-transfers.store'), [
            'student_id' => $this->student->id,
            'to_branch_id' => $this->pusatBranch->id,
            'effective_date' => '2026-01-05',
            'reason' => 'Tes mutasi ke cabang yang sama.',
        ]);

        $response->assertSessionHasErrors('to_branch_id');
    }

    public function test_complete_multi_tier_transfer_approval_flow(): void
    {
        // 1. Ajukan mutasi
        $this->post(route('student-branch-transfers.store'), [
            'student_id' => $this->student->id,
            'to_branch_id' => $this->dirgantaraBranch->id,
            'academic_year_id' => $this->academicYear->id,
            'effective_date' => '2026-01-05',
            'reason' => 'Pindah domisili resmi.',
        ]);

        $transfer = StudentBranchTransfer::where('student_id', $this->student->id)->firstOrFail();
        $this->assertEquals('menunggu_persetujuan_asal', $transfer->status);

        // 2. Persetujuan Cabang Asal
        $this->post(route('student-branch-transfers.approve-origin', $transfer->id), [
            'origin_notes' => 'Berkas administrasi dan riwayat SPP di cabang asal lengkap.',
        ]);

        $transfer->refresh();
        $this->assertEquals('menunggu_persetujuan_tujuan', $transfer->status);
        $this->assertNotNull($transfer->origin_approved_at);

        // 3. Persetujuan Cabang Tujuan & Penempatan Rombel
        $this->post(route('student-branch-transfers.approve-destination', $transfer->id), [
            'to_class_id' => $this->classDirgantara->id,
            'destination_notes' => 'Kuota rombel 7-SMP Dirgantara tersedia, siap menerima.',
        ]);

        $transfer->refresh();
        $this->assertEquals('menunggu_persetujuan_pusat', $transfer->status);
        $this->assertEquals($this->classDirgantara->id, $transfer->to_class_id);

        // 4. Pengesahan Pusat & Eksekusi Pindah Siswa
        $this->post(route('student-branch-transfers.approve-central', $transfer->id), [
            'central_notes' => 'Disahkan oleh Kepala Sekolah Pusat.',
        ]);

        $transfer->refresh();
        $this->assertEquals('disetujui', $transfer->status);
        $this->assertNotNull($transfer->central_approved_at);

        // 5. Verifikasi bahwa data siswa resmi berpindah ke Cabang Habibie Dirgantara
        $this->student->refresh();
        $this->assertEquals($this->dirgantaraBranch->id, $this->student->school_branch_id);

        // Verifikasi enrollment: rombel lama ditandai 'mutasi', rombel baru aktif
        $this->assertDatabaseHas('class_enrollments', [
            'student_id' => $this->student->id,
            'school_class_id' => $this->classPusat->id,
            'status' => 'mutasi',
        ]);

        $this->assertDatabaseHas('class_enrollments', [
            'student_id' => $this->student->id,
            'school_class_id' => $this->classDirgantara->id,
            'status' => 'aktif',
        ]);
    }

    public function test_can_reject_transfer_request(): void
    {
        $this->post(route('student-branch-transfers.store'), [
            'student_id' => $this->student->id,
            'to_branch_id' => $this->dirgantaraBranch->id,
            'academic_year_id' => $this->academicYear->id,
            'effective_date' => '2026-01-05',
            'reason' => 'Permohonan mutasi',
        ]);

        $transfer = StudentBranchTransfer::where('student_id', $this->student->id)->firstOrFail();

        $response = $this->post(route('student-branch-transfers.reject', $transfer->id), [
            'rejection_reason' => 'Kapasitas jenjang tujuan telah melebihi batas maksimum.',
        ]);

        $response->assertSessionHas('success');

        $transfer->refresh();
        $this->assertEquals('ditolak', $transfer->status);
        $this->assertEquals('Kapasitas jenjang tujuan telah melebihi batas maksimum.', $transfer->rejection_reason);

        // Siswa tetap di cabang asal
        $this->student->refresh();
        $this->assertEquals($this->pusatBranch->id, $this->student->school_branch_id);
    }
}
