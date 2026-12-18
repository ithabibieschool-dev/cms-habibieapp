<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\ExamParticipant;
use App\Models\ExamSchedule;
use App\Models\ExamType;
use App\Models\GradeLevel;
use App\Models\Room;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\Subject;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExamScheduleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_exam_schedule_supports_class_and_student_with_financial_clearance_and_dispensation(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Superadmin');
        $this->actingAs($admin);

        $branch = SchoolBranch::firstOrCreate(
            ['code' => 'PST'],
            [
                'name' => 'Habibie School Pusat',
                'type' => 'pusat',
                'curriculum_mode' => 'integrated',
                'is_active' => true,
            ]
        );

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $grade = GradeLevel::create([
            'name' => 'Tingkat 8',
            'level_number' => 8,
        ]);

        $class = SchoolClass::create([
            'school_branch_id' => $branch->id,
            'academic_year_id' => $year->id,
            'grade_level_id' => $grade->id,
            'name' => '8A',
            'capacity' => 30,
        ]);

        $subject = Subject::create([
            'code' => 'IPA-8',
            'name' => 'IPA Terpadu',
            'is_active' => true,
        ]);

        $room = Room::create([
            'school_branch_id' => $branch->id,
            'name' => 'Ruang Ujian 1',
            'code' => 'RU-1',
            'type' => 'kelas_teori',
            'capacity' => 30,
            'is_active' => true,
        ]);

        $supervisor = Employee::create([
            'name' => 'Pengawas 1',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $paidStudent = Student::create([
            'name' => 'Siswa Lunas',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'school_branch_id' => $branch->id,
            'status' => 'aktif',
            'current_class_id' => $class->id,
        ]);

        $unpaidStudent = Student::create([
            'name' => 'Siswa Tunggakan',
            'gender' => 'P',
            'learning_type' => 'reguler',
            'school_branch_id' => $branch->id,
            'status' => 'aktif',
            'current_class_id' => $class->id,
        ]);

        StudentInvoice::create([
            'student_id' => $unpaidStudent->id,
            'academic_year_id' => $year->id,
            'invoice_number' => 'INV-EXAM-01',
            'title' => 'SPP Desember',
            'invoice_date' => now()->toDateString(),
            'total_amount' => 350000,
            'paid_amount' => 0,
            'remaining_amount' => 350000,
            'status' => 'belum_bayar',
            'due_date' => now()->addDays(5)->toDateString(),
        ]);

        // 1. Index seeds default exam types and loads cleanly
        $indexRes = $this->get(route('exam-schedules.index'));
        $indexRes->assertOk();
        $pasType = ExamType::where('code', 'PAS')->firstOrFail();

        // 2. Create class-wide PAS exam requiring financial clearance
        $createRes = $this->post(route('exam-schedules.store'), [
            'academic_year_id' => $year->id,
            'exam_type_id' => $pasType->id,
            'target_type' => 'class',
            'school_class_id' => $class->id,
            'subject_id' => $subject->id,
            'supervisor_id' => $supervisor->id,
            'room_id' => $room->id,
            'exam_date' => '2026-12-15',
            'start_time' => '08:00',
            'end_time' => '09:30',
            'delivery_mode' => 'tatap_muka',
            'requires_financial_clearance' => true,
            'status' => 'terjadwal',
        ]);
        $createRes->assertSessionHasNoErrors();

        $examSchedule = ExamSchedule::firstOrFail();
        $this->assertSame(2, $examSchedule->participants()->count());

        $paidPart = ExamParticipant::where('exam_schedule_id', $examSchedule->id)
            ->where('student_id', $paidStudent->id)
            ->firstOrFail();
        $unpaidPart = ExamParticipant::where('exam_schedule_id', $examSchedule->id)
            ->where('student_id', $unpaidStudent->id)
            ->firstOrFail();

        $this->assertTrue($paidPart->is_eligible);
        $this->assertSame('lunas', $paidPart->financial_status);

        $this->assertFalse($unpaidPart->is_eligible);
        $this->assertSame('belum_lunas', $unpaidPart->financial_status);
        $this->assertEquals(350000, $unpaidPart->unpaid_amount);

        // 3. Grant dispensation -> student becomes eligible
        $dispRes = $this->post(route('exam-schedules.participants.dispensation', $unpaidPart->id), [
            'dispensation_reason' => 'Janji bayar orang tua tanggal 20',
            'dispensation_target_date' => '2026-12-20',
        ]);
        $dispRes->assertSessionHasNoErrors();
        $unpaidPart->refresh();
        $this->assertTrue($unpaidPart->is_eligible);
        $this->assertSame('dispensasi', $unpaidPart->financial_status);

        // 4. Individual student exam schedule (Ujian Susulan)
        $susulanType = ExamType::where('code', 'SUSULAN')->firstOrFail();
        $indRes = $this->post(route('exam-schedules.store'), [
            'academic_year_id' => $year->id,
            'exam_type_id' => $susulanType->id,
            'target_type' => 'student',
            'student_id' => $paidStudent->id,
            'subject_id' => $subject->id,
            'room_id' => $room->id,
            'exam_date' => '2026-12-16',
            'start_time' => '10:00',
            'end_time' => '11:30',
            'delivery_mode' => 'tatap_muka',
            'requires_financial_clearance' => false,
            'status' => 'terjadwal',
        ]);
        $indRes->assertSessionHasNoErrors();
        $this->assertSame(2, ExamSchedule::count());

        // 5. Room conflict detection on same date & overlapping time
        $conflictRes = $this->post(route('exam-schedules.store'), [
            'academic_year_id' => $year->id,
            'exam_type_id' => $susulanType->id,
            'target_type' => 'student',
            'student_id' => $unpaidStudent->id,
            'subject_id' => $subject->id,
            'room_id' => $room->id,
            'exam_date' => '2026-12-16',
            'start_time' => '10:30',
            'end_time' => '12:00',
            'delivery_mode' => 'tatap_muka',
            'requires_financial_clearance' => false,
            'status' => 'terjadwal',
        ]);
        $conflictRes->assertSessionHasErrors('room_id');
    }
}
