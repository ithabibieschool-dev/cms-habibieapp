<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\AspirationBox;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\LibraryBook;
use App\Models\LibraryLoan;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\Subject;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Wave11FormRequestValidationTest extends TestCase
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

    public function test_setting_form_requests_validate_and_persist(): void
    {
        $invalidPreset = $this->actingAs($this->admin)->put(route('settings.preset.update'), ['school_preset' => 'unknown']);
        $invalidPreset->assertSessionHasErrors(['school_preset']);

        $cmsRes = $this->actingAs($this->admin)->put(route('settings.cms.update'), [
            'cms_headline' => 'Sekolah Inovatif',
        ]);
        $cmsRes->assertRedirect();
        $cmsRes->assertSessionHasNoErrors();

        $termRes = $this->actingAs($this->admin)->put(route('settings.terminology.update'), [
            'teacher' => 'Fasilitator',
        ]);
        $termRes->assertRedirect();

        $themeRes = $this->actingAs($this->admin)->put(route('settings.theme.update'), [
            'ui_theme' => 'modern',
        ]);
        $themeRes->assertRedirect();
    }

    public function test_library_form_requests_validate_and_persist(): void
    {
        $invalid = $this->actingAs($this->admin)->post(route('library.books.store'), []);
        $invalid->assertSessionHasErrors(['code', 'title', 'category', 'book_type', 'total_copies', 'late_fee_per_day']);

        $storeRes = $this->actingAs($this->admin)->post(route('library.books.store'), [
            'code' => 'BK-001',
            'title' => 'Fisika Dasar',
            'category' => 'sains',
            'book_type' => 'fisik',
            'total_copies' => 5,
            'late_fee_per_day' => 1000,
        ]);
        $storeRes->assertRedirect();
        $book = LibraryBook::firstOrFail();

        $updateRes = $this->actingAs($this->admin)->put(route('library.books.update', $book->id), [
            'code' => 'BK-001',
            'title' => 'Fisika Dasar Edisi 2',
            'category' => 'sains',
            'book_type' => 'fisik',
            'total_copies' => 6,
            'late_fee_per_day' => 1500,
        ]);
        $updateRes->assertRedirect();
        $this->assertEquals('Fisika Dasar Edisi 2', $book->fresh()->title);

        $student = Student::create([
            'name' => 'Siswa Peminjam',
            'gender' => 'P',
            'nis' => '77001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $loanRes = $this->actingAs($this->admin)->post(route('library.loans.store'), [
            'library_book_id' => $book->id,
            'student_id' => $student->id,
            'borrowed_at' => '2026-12-09',
            'due_date' => '2026-12-16',
        ]);
        $loanRes->assertRedirect();
        $loan = LibraryLoan::firstOrFail();

        $returnRes = $this->actingAs($this->admin)->patch(route('library.loans.return', $loan->id), [
            'returned_at' => '2026-12-12',
            'fine_paid' => false,
        ]);
        $returnRes->assertRedirect();
    }

    public function test_survey_and_whatsapp_form_requests_validate_and_persist(): void
    {
        $employee = Employee::create([
            'nip' => 'EMP-701',
            'name' => 'Guru Evaluasi',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'join_date' => '2025-01-01',
        ]);

        $evalRes = $this->actingAs($this->admin)->post(route('surveys.teacher-evaluations.store'), [
            'employee_id' => $employee->id,
            'evaluator_type' => 'student',
            'teaching_clarity_rating' => 5,
            'pedagogical_empathy_rating' => 5,
            'responsiveness_rating' => 4,
            'classroom_management_rating' => 5,
        ]);
        $evalRes->assertRedirect();

        $aspRes = $this->actingAs($this->admin)->post(route('surveys.aspirations.store'), [
            'category' => 'fasilitas',
            'subject' => 'Perbaikan AC Kelas',
            'message' => 'Mohon pengecekan AC ruang 2.',
        ]);
        $aspRes->assertRedirect();
        $aspiration = AspirationBox::firstOrFail();

        $respondRes = $this->actingAs($this->admin)->patch(route('surveys.aspirations.respond', $aspiration->id), [
            'status' => 'in_review',
            'admin_response' => 'Sudah diteruskan ke tim sarpras.',
        ]);
        $respondRes->assertRedirect();

        $waConfigRes = $this->actingAs($this->admin)->put(route('whatsapp-gateway.config.update'), [
            'whatsapp_provider' => 'fonnte',
            'whatsapp_api_url' => 'https://api.fonnte.com/send',
        ]);
        $waConfigRes->assertRedirect();

        $waBroadcastRes = $this->actingAs($this->admin)->post(route('whatsapp-gateway.broadcasts.store'), [
            'title' => 'Info Libur',
            'target_audience' => 'all_parents',
            'message_template' => 'Pengumuman libur semester.',
        ]);
        $waBroadcastRes->assertRedirect();
    }

    public function test_teaching_journal_form_requests_validate_and_execute(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $gradeLevel = GradeLevel::create(['name' => 'Kelas 7', 'level_number' => 7]);
        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => '7-A',
            'capacity' => 30,
        ]);
        $subject = Subject::create(['code' => 'MTK-7', 'name' => 'Matematika']);
        Employee::create([
            'nip' => 'EMP-702',
            'name' => 'Guru Jurnal',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'join_date' => '2025-01-01',
            'is_active' => true,
        ]);

        $storeRes = $this->actingAs($this->admin)->post(route('teaching-journals.store'), [
            'school_class_id' => $schoolClass->id,
            'subject_id' => $subject->id,
            'journal_date' => '2026-12-09',
            'duration_hours' => 2,
            'topic' => 'Persamaan Linear',
        ]);
        $storeRes->assertRedirect();
        $storeRes->assertSessionHasNoErrors();

        $parseRes = $this->actingAs($this->admin)->postJson(route('teaching-journals.parse-narrative'), [
            'school_class_id' => $schoolClass->id,
            'narrative' => 'Hari ini siswa aktif berdiskusi.',
        ]);
        $parseRes->assertOk();

        $cleanRes = $this->actingAs($this->admin)->postJson(route('teaching-journals.clean-voice'), [
            'transcript' => 'siswa sudah paham materi dengan baik',
            'student_name' => 'Budi',
        ]);
        $cleanRes->assertOk();
    }
}
