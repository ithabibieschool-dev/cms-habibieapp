<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\AspirationBox;
use App\Models\Employee;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentInvoice;
use App\Models\Subject;
use App\Models\TeacherEvaluation;
use App\Models\User;
use App\Models\WhatsappBroadcast;
use App\Models\WhatsappLog;
use App\Services\SurveyAspirationService;
use App\Services\WhatsappGatewayService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SurveyAspirationAndWhatsappGatewayTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected User $teacherUser;
    protected User $parentUser;
    protected User $studentUser;
    protected Employee $teacher;
    protected AcademicYear $academicYear;
    protected Semester $semester;
    protected SchoolClass $schoolClass;
    protected Student $student;
    protected SurveyAspirationService $surveyService;
    protected WhatsappGatewayService $waService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->adminUser = User::factory()->create(['name' => 'Kepala Sekolah']);
        $this->adminUser->assignRole('Superadmin');

        $this->teacherUser = User::factory()->create(['name' => 'Ibu Siti Aminah, M.Pd']);
        $this->teacherUser->assignRole('Guru');

        $this->teacher = Employee::create([
            'user_id' => $this->teacherUser->id,
            'nip' => '198701012015012001',
            'name' => 'Ibu Siti Aminah, M.Pd',
            'gender' => 'P',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $this->academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $this->semester = Semester::create([
            'academic_year_id' => $this->academicYear->id,
            'name' => 'Semester Ganjil 2026/2027',
            'semester_number' => 1,
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $this->schoolClass = SchoolClass::create([
            'name' => 'X-IPA-1',
            'grade_level_id' => $gradeLevel->id,
            'academic_year_id' => $this->academicYear->id,
            'homeroom_teacher_id' => $this->teacher->id,
            'status' => 'aktif',
        ]);

        $this->studentUser = User::factory()->create(['name' => 'Bima Perkasa']);
        $this->studentUser->assignRole('Siswa');

        $this->parentUser = User::factory()->create(['name' => 'Bapak Joko Perkasa']);
        $this->parentUser->assignRole('Orang Tua');

        $this->student = Student::create([
            'user_id' => $this->studentUser->id,
            'nis' => '202601001',
            'nisn' => '0098765432',
            'name' => 'Bima Perkasa',
            'gender' => 'L',
            'current_class_id' => $this->schoolClass->id,
            'status' => 'aktif',
            'mother_phone' => '081234567890',
            'father_phone' => '081234567890',
        ]);

        $this->student->parents()->attach($this->parentUser->id, ['relationship' => 'ayah']);

        $this->surveyService = app(SurveyAspirationService::class);
        $this->waService = app(WhatsappGatewayService::class);
    }

    public function test_can_submit_teacher_evaluation_and_calculate_average_metrics(): void
    {
        // 1. Siswa mengisi evaluasi untuk Guru Siti
        $eval = $this->surveyService->storeTeacherEvaluation([
            'employee_id' => $this->teacher->id,
            'semester_id' => $this->semester->id,
            'evaluator_type' => 'student',
            'student_id' => $this->student->id,
            'teaching_clarity_rating' => 5,
            'pedagogical_empathy_rating' => 4,
            'responsiveness_rating' => 5,
            'classroom_management_rating' => 4,
            'feedback_text' => 'Penjelasan Bu Siti sangat mudah dipahami dan beliau sangat ramah.',
            'is_anonymous' => true,
        ], $this->studentUser);

        $this->assertDatabaseHas('teacher_evaluations', [
            'id' => $eval->id,
            'employee_id' => $this->teacher->id,
            'average_score' => 4.50,
            'is_anonymous' => true,
        ]);

        // 2. Cegah evaluasi duplikat di semester yang sama oleh siswa yang sama
        $this->expectException(\Illuminate\Validation\ValidationException::class);
        $this->surveyService->storeTeacherEvaluation([
            'employee_id' => $this->teacher->id,
            'semester_id' => $this->semester->id,
            'evaluator_type' => 'student',
            'student_id' => $this->student->id,
            'teaching_clarity_rating' => 4,
            'pedagogical_empathy_rating' => 4,
            'responsiveness_rating' => 4,
            'classroom_management_rating' => 4,
        ], $this->studentUser);
    }

    public function test_can_submit_aspiration_box_and_admin_can_respond(): void
    {
        // 1. Pengajuan aspirasi (dengan opsi anonim)
        $aspiration = $this->surveyService->storeAspiration([
            'submitter_role' => 'orang_tua',
            'is_anonymous' => true,
            'category' => 'fasilitas',
            'subject' => 'AC Ruang Laboratorium Komputer Kurang Dingin',
            'message' => 'Mohon untuk diperiksa pendingin ruangan lab komputer karena anak-anak merasa kepanasan saat praktik siang.',
        ], null, $this->parentUser);

        $this->assertNotEmpty($aspiration->ticket_number);
        $this->assertEquals('pending', $aspiration->status);
        $this->assertNull($aspiration->submitter_name);

        // 2. Admin merespons dan menyelesaikan tiket
        $updated = $this->surveyService->respondAspiration($aspiration, [
            'status' => 'resolved',
            'admin_response' => 'Terima kasih atas masukannya. Teknisi telah melakukan servis dan penambahan freon pada AC lab komputer kemarin siang.',
        ], $this->adminUser);

        $this->assertEquals('resolved', $updated->status);
        $this->assertNotNull($updated->responded_at);
        $this->assertEquals($this->adminUser->id, $updated->responded_by);
    }

    public function test_whatsapp_gateway_normalizes_number_and_dispatches_messages(): void
    {
        // 1. Normalisasi nomor telepon Indonesia (08... -> 628...)
        $phone1 = $this->waService->normalizePhoneNumber('0812-3456-7890');
        $this->assertEquals('6281234567890', $phone1);

        $phone2 = $this->waService->normalizePhoneNumber('+62 857 1111 2222');
        $this->assertEquals('6285711112222', $phone2);

        // 2. Pengiriman direct message
        $log = $this->waService->sendDirectMessage(
            '081234567890',
            'Halo ini pengujian gateway WhatsApp',
            'system_notice',
            'Bapak Joko'
        );

        $this->assertDatabaseHas('whatsapp_logs', [
            'id' => $log->id,
            'phone_number' => '6281234567890',
            'status' => 'sent',
            'recipient_name' => 'Bapak Joko',
        ]);
    }

    public function test_whatsapp_attendance_alert_and_tuition_reminder(): void
    {
        // 1. Notifikasi Presensi Siswa ke Orang Tua
        $attendance = StudentAttendance::create([
            'student_id' => $this->student->id,
            'school_class_id' => $this->schoolClass->id,
            'academic_year_id' => $this->academicYear->id,
            'date' => now()->toDateString(),
            'status' => 'terlambat',
            'scan_time' => now()->toTimeString(),
            'notes' => 'Terlambat 15 menit karena hujan deras',
        ]);

        $logAtt = $this->waService->dispatchAttendanceAlert($attendance);
        $this->assertNotNull($logAtt);
        $this->assertEquals('attendance_alert', $logAtt->message_type);
        $this->assertStringContainsString('Bima Perkasa', $logAtt->message_body);
        $this->assertStringContainsString('TERLAMBAT', $logAtt->message_body);

        // 2. Notifikasi Tagihan SPP Siswa ke Orang Tua
        $tariff = FeeTariff::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->schoolClass->grade_level_id,
            'name' => 'SPP Kelas 10 2026/2027',
            'code' => 'SPP-10',
            'fee_type' => 'spp',
            'amount' => 500000,
            'is_active' => true,
        ]);

        $invoice = StudentInvoice::create([
            'student_id' => $this->student->id,
            'fee_tariff_id' => $tariff->id,
            'academic_year_id' => $this->academicYear->id,
            'invoice_number' => 'INV-202610-001',
            'title' => 'SPP Bulan Oktober 2026',
            'period' => '2026-10',
            'invoice_date' => now()->toDateString(),
            'due_date' => now()->addDays(3)->toDateString(),
            'total_amount' => 500000,
            'paid_amount' => 0,
            'remaining_amount' => 500000,
            'status' => 'belum_bayar',
        ]);

        $logInv = $this->waService->dispatchTuitionReminder($invoice);
        $this->assertNotNull($logInv);
        $this->assertEquals('tuition_reminder', $logInv->message_type);
        $this->assertStringContainsString('INV-202610-001', $logInv->message_body);
        $this->assertStringContainsString('500.000', $logInv->message_body);
    }

    public function test_whatsapp_mass_broadcast_campaign(): void
    {
        $broadcast = $this->waService->createBroadcast([
            'title' => 'Pengumuman Libur Nasional & Maulid Nabi',
            'target_audience' => 'all_parents',
            'message_template' => 'Yth. Bapak/Ibu {name}, diberitahukan bahwa KBM libur pada hari Senin mendatang.',
        ], $this->adminUser);

        $this->assertEquals(1, $broadcast->total_recipients);

        $processed = $this->waService->processBroadcast($broadcast);
        $this->assertEquals('completed', $processed->status);
        $this->assertEquals(1, $processed->total_sent);

        $this->assertDatabaseHas('whatsapp_logs', [
            'whatsapp_broadcast_id' => $broadcast->id,
            'message_type' => 'broadcast',
            'status' => 'sent',
        ]);
    }

    public function test_whatsapp_broadcast_dispatches_queued_job_via_http(): void
    {
        \Illuminate\Support\Facades\Queue::fake();

        $broadcast = $this->waService->createBroadcast([
            'title' => 'Pengumuman Rapat Wali Murid',
            'target_audience' => 'all_parents',
            'message_template' => 'Yth. {name}, undangan rapat.',
        ], $this->adminUser);

        $res = $this->actingAs($this->adminUser)->post(route('whatsapp-gateway.broadcasts.process', $broadcast->id));
        $res->assertRedirect();

        \Illuminate\Support\Facades\Queue::assertPushed(\App\Jobs\SendWhatsappBroadcastJob::class, function ($job) use ($broadcast) {
            return $job->broadcast->id === $broadcast->id;
        });
    }

    public function test_http_endpoints_for_survey_and_aspiration(): void
    {
        // 1. Akses halaman index survei & aspirasi
        $this->actingAs($this->studentUser)->get(route('surveys.index'))
            ->assertOk();

        // 2. Siswa submit evaluasi guru via HTTP
        $evalRes = $this->actingAs($this->studentUser)->post(route('surveys.teacher-evaluations.store'), [
            'employee_id' => $this->teacher->id,
            'semester_id' => $this->semester->id,
            'evaluator_type' => 'student',
            'student_id' => $this->student->id,
            'teaching_clarity_rating' => 5,
            'pedagogical_empathy_rating' => 5,
            'responsiveness_rating' => 5,
            'classroom_management_rating' => 5,
            'feedback_text' => 'Sangat menginspirasi.',
            'is_anonymous' => true,
        ]);
        $evalRes->assertRedirect();
        $this->assertDatabaseHas('teacher_evaluations', [
            'employee_id' => $this->teacher->id,
            'average_score' => 5.0,
        ]);

        // 3. Orang tua kirim tiket aspirasi via HTTP
        $aspRes = $this->actingAs($this->parentUser)->post(route('surveys.aspirations.store'), [
            'category' => 'kurikulum',
            'subject' => 'Tambahan Jam Coding & Robotik',
            'message' => 'Mohon dipertimbangkan untuk menambah materi coding dan AI.',
            'is_anonymous' => false,
            'submitter_name' => 'Bapak Joko',
        ]);
        $aspRes->assertRedirect();

        $aspiration = AspirationBox::where('subject', 'Tambahan Jam Coding & Robotik')->firstOrFail();
        $this->assertEquals('pending', $aspiration->status);

        // 4. Admin menanggapi aspirasi via HTTP
        $respRes = $this->actingAs($this->adminUser)->patch(route('surveys.aspirations.respond', $aspiration->id), [
            'status' => 'in_review',
            'admin_response' => 'Usulan kurikulum sedang dibahas dalam rapat kurikulum sekolah.',
        ]);
        $respRes->assertRedirect();

        $aspiration->refresh();
        $this->assertEquals('in_review', $aspiration->status);
        $this->assertNotNull($aspiration->admin_response);
    }

    public function test_http_endpoints_for_whatsapp_gateway_config_and_invoice_reminder(): void
    {
        // 1. Admin membuka dashboard gateway
        $this->actingAs($this->adminUser)->get(route('whatsapp-gateway.index'))
            ->assertOk();

        // 2. Admin memperbarui konfigurasi gateway
        $configRes = $this->actingAs($this->adminUser)->put(route('whatsapp-gateway.config.update'), [
            'whatsapp_provider' => 'mock_simulated',
            'whatsapp_sender_number' => '6281122334455',
        ]);
        $configRes->assertRedirect();
        $this->assertDatabaseHas('settings', [
            'key' => 'whatsapp_sender_number',
            'value' => '6281122334455',
        ]);

        // 3. Admin kirim pengingat tagihan SPP via HTTP
        $tariff = FeeTariff::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->schoolClass->grade_level_id,
            'name' => 'SPP Bulanan 2026',
            'code' => 'SPP-2026',
            'fee_type' => 'spp',
            'amount' => 450000,
            'is_active' => true,
        ]);

        $invoice = StudentInvoice::create([
            'student_id' => $this->student->id,
            'fee_tariff_id' => $tariff->id,
            'academic_year_id' => $this->academicYear->id,
            'invoice_number' => 'INV-WA-001',
            'title' => 'SPP November 2026',
            'period' => '2026-11',
            'invoice_date' => now()->toDateString(),
            'due_date' => now()->addDays(5)->toDateString(),
            'total_amount' => 450000,
            'paid_amount' => 0,
            'remaining_amount' => 450000,
            'status' => 'belum_bayar',
        ]);

        $reminderRes = $this->actingAs($this->adminUser)->post(route('whatsapp-gateway.invoices.remind', $invoice->id));
        $reminderRes->assertRedirect();

        $this->assertDatabaseHas('whatsapp_logs', [
            'related_id' => $invoice->id,
            'message_type' => 'tuition_reminder',
            'status' => 'sent',
        ]);
    }
}
