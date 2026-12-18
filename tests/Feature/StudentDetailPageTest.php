<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\AdmissionApplication;
use App\Models\AdmissionBatch;
use App\Models\CashAccount;
use App\Models\Employee;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\StudentPayment;
use App\Models\TrialClass;
use App\Models\TrialClassOffer;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StudentDetailPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_authorized_user_can_view_student_detail_page(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('students.view');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $teacherUser = User::factory()->create();
        $teacher = Employee::create([
            'user_id' => $teacherUser->id,
            'nip' => 'EMP001',
            'name' => 'Budi Santoso, S.Pd',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $class = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $teacher->id,
            'name' => '10-IPA-1',
            'capacity' => 30,
            'is_active' => true,
        ]);

        $student = Student::create([
            'current_class_id' => $class->id,
            'nisn' => '0012345678',
            'nis' => '20261001',
            'nik' => '3171012345670001',
            'name' => 'Ahmad Faiz Pratama',
            'gender' => 'L',
            'birth_place' => 'Jakarta',
            'birth_date' => '2010-05-15',
            'religion' => 'Islam',
            'blood_type' => 'O',
            'address' => 'Jl. Merdeka No. 10, Jakarta',
            'phone' => '081234567890',
            'email' => 'faiz@example.com',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'admission_date' => '2026-07-15',
            'father_name' => 'Bambang Pratama',
            'father_phone' => '08111222333',
            'mother_name' => 'Siti Nurhaliza',
            'mother_phone' => '08111222444',
        ]);

        $cashAccount = CashAccount::create([
            'name' => 'Bank Mandiri Utama',
            'account_number' => '1234567890',
            'bank_name' => 'Mandiri',
            'type' => 'bank',
            'current_balance' => 10000000,
            'is_active' => true,
        ]);

        $tariff = FeeTariff::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'SPP Bulanan 2026',
            'code' => 'SPP-2026',
            'fee_type' => 'spp',
            'billing_cycle' => 'bulanan',
            'amount' => 500000,
            'is_active' => true,
        ]);

        $invoice = StudentInvoice::create([
            'student_id' => $student->id,
            'fee_tariff_id' => $tariff->id,
            'academic_year_id' => $academicYear->id,
            'cash_account_id' => $cashAccount->id,
            'invoice_number' => 'INV-2026-0001',
            'title' => 'SPP Juli 2026',
            'period' => '2026-07',
            'invoice_date' => '2026-07-01',
            'due_date' => '2026-07-10',
            'total_amount' => 500000,
            'paid_amount' => 500000,
            'remaining_amount' => 0,
            'status' => 'lunas',
        ]);

        StudentPayment::create([
            'student_invoice_id' => $invoice->id,
            'student_id' => $student->id,
            'payment_number' => 'KWT-202607-0001',
            'payment_date' => '2026-07-05',
            'amount' => 500000,
            'payment_method' => 'transfer_bank',
        ]);

        $response = $this->actingAs($admin)->get(route('students.show', $student->id));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Student/Show')
            ->has('student', fn (Assert $s) => $s
                ->where('id', $student->id)
                ->where('name', 'Ahmad Faiz Pratama')
                ->where('nisn', '0012345678')
                ->etc()
            )
            ->has('cardData')
            ->has('enrollments')
            ->has('evaluations')
            ->has('counselingRecords')
            ->has('attendances.summary')
            ->has('finances.invoices')
        );
    }

    public function test_student_detail_shows_trial_class_registration_origin(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('students.view');

        $student = Student::create([
            'name' => 'Kirana Larasati',
            'gender' => 'P',
            'birth_date' => '2012-08-20',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        $trialClass = TrialClass::create([
            'registration_number' => 'TC-2026-001',
            'student_name' => 'Kirana Larasati',
            'student_gender' => 'P',
            'student_age' => 14,
            'parent_name' => 'Ibu Larasati',
            'parent_phone' => '081299887766',
            'trial_date' => '2026-08-01',
            'status' => 'converted',
            'recommendation' => 'recommended',
            'observation_notes' => 'Siswa sangat aktif dan antusias.',
        ]);

        $offer = TrialClassOffer::create([
            'trial_class_id' => $trialClass->id,
            'offer_number' => 'OFF-2026-001',
            'issue_date' => '2026-08-02',
            'valid_until' => '2026-08-16',
            'deal_date' => '2026-08-05',
            'standard_entrance_fee' => 10000000,
            'standard_monthly_spp' => 1500000,
            'negotiated_entrance_fee' => 8500000,
            'negotiated_monthly_spp' => 1300000,
            'discount_amount' => 1500000,
            'discount_notes' => 'Diskon jalur trial class berprestasi',
            'payment_scheme' => 'cicilan_3x',
            'installment_count' => 3,
            'down_payment' => 3000000,
            'negotiation_status' => 'converted',
            'converted_student_id' => $student->id,
        ]);

        $response = $this->actingAs($admin)->get(route('students.show', $student->id));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Student/Show')
            ->where('registration.type', 'trial_class')
            ->where('registration.offer_number', 'OFF-2026-001')
            ->where('registration.trial_class.registration_number', 'TC-2026-001')
            ->where('registration.negotiated_entrance_fee', 8500000)
        );
    }

    public function test_student_detail_shows_ppdb_registration_origin(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('students.view');

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $batch = AdmissionBatch::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'Gelombang 1 Reguler',
            'batch_code' => 'GEL1-2026',
            'start_date' => '2026-01-01',
            'end_date' => '2026-03-31',
            'is_active' => true,
        ]);

        $student = Student::create([
            'name' => 'Rian Hidayat',
            'gender' => 'L',
            'birth_date' => '2011-03-10',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        AdmissionApplication::create([
            'admission_batch_id' => $batch->id,
            'registration_number' => 'PPDB-2026-0099',
            'name' => 'Rian Hidayat',
            'gender' => 'L',
            'birth_date' => '2011-03-10',
            'learning_type' => 'reguler',
            'previous_school' => 'SMP Negeri 1 Jakarta',
            'assessment_score' => 88.50,
            'status' => 'accepted',
            'review_notes' => 'Lulus tes akademik dan wawancara.',
            'converted_to_student_id' => $student->id,
        ]);

        $response = $this->actingAs($admin)->get(route('students.show', $student->id));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Student/Show')
            ->where('registration.type', 'ppdb')
            ->where('registration.registration_number', 'PPDB-2026-0099')
            ->where('registration.batch_name', 'Gelombang 1 Reguler')
        );
    }

    public function test_authorized_user_can_update_student_details_and_redirect_back(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('students.manage');

        $student = Student::create([
            'name' => 'Doni Salman',
            'gender' => 'L',
            'birth_date' => '2012-01-01',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'phone' => '081234567890',
        ]);

        $response = $this->actingAs($admin)
            ->from(route('students.show', $student->id))
            ->put(route('students.update', $student->id), [
                'name' => 'Doni Salman Perkasa',
                'gender' => 'L',
                'learning_type' => 'homeschooling',
                'status' => 'aktif',
                'phone' => '089988776655',
            ]);

        $response->assertRedirect(route('students.show', $student->id));
        $this->assertDatabaseHas('students', [
            'id' => $student->id,
            'name' => 'Doni Salman Perkasa',
            'learning_type' => 'homeschooling',
            'phone' => '089988776655',
        ]);
    }
}
