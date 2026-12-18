<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentLeave;
use App\Models\User;
use App\Services\StudentLeaveService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentLeaveTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_student_leave_and_auto_sync_attendance(): void
    {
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
        $homeroomTeacher = Employee::create([
            'user_id' => $teacherUser->id,
            'nip' => 'GURU9999',
            'name' => 'Wali Kelas 10A',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => '10-IPA-1',
            'capacity' => 30,
            'homeroom_teacher_id' => $homeroomTeacher->id,
        ]);

        $student = Student::create([
            'name' => 'Ahmad Fikri',
            'gender' => 'L',
            'nis' => '102938',
            'nisn' => '0098765432',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
            'parent_name' => 'Hendra Setiawan',
            'parent_phone' => '081234567890',
        ]);

        $service = app(StudentLeaveService::class);

        // 1. Submit leave (Senin s/d Selasa - 2 hari)
        $leave = $service->createLeave([
            'student_id' => $student->id,
            'permission_type' => StudentLeave::TYPE_SAKIT,
            'start_date' => '2026-11-02', // Monday
            'end_date' => '2026-11-03',   // Tuesday
            'reason' => 'Demam tinggi dan istirahat dokter',
            'applicant_name' => 'Hendra Setiawan',
            'applicant_phone' => '081234567890',
        ]);

        $this->assertEquals(StudentLeave::STATUS_PENDING, $leave->status);
        $this->assertEquals(2, $leave->total_days);
        $this->assertEquals($schoolClass->id, $leave->school_class_id);

        // 2. Approve by homeroom teacher
        $approved = $service->approveLeave($leave, $teacherUser->id);
        $this->assertEquals(StudentLeave::STATUS_APPROVED, $approved->status);
        $this->assertEquals($teacherUser->id, $approved->approved_by_id);

        // 3. Verify attendance records were auto-created
        $attendances = StudentAttendance::where('student_id', $student->id)
            ->whereBetween('date', ['2026-11-02', '2026-11-03'])
            ->get();

        $this->assertCount(2, $attendances);
        foreach ($attendances as $att) {
            $this->assertEquals('sakit', $att->status);
            $this->assertEquals($schoolClass->id, $att->school_class_id);
        }

        // 4. Reject and revert attendance
        $rejected = $service->rejectLeave($approved, $teacherUser->id, 'Surat dokter tidak valid.');
        $this->assertEquals(StudentLeave::STATUS_REJECTED, $rejected->status);
        $this->assertEquals('Surat dokter tidak valid.', $rejected->rejection_reason);

        $revertedAttendances = StudentAttendance::where('student_id', $student->id)
            ->whereBetween('date', ['2026-11-02', '2026-11-03'])
            ->get();
        $this->assertCount(0, $revertedAttendances);
    }

    public function test_can_cancel_pending_student_leave(): void
    {
        $student = Student::create([
            'name' => 'Budi Santoso',
            'gender' => 'L',
            'nis' => '102939',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'parent_name' => 'Santoso',
        ]);

        $service = app(StudentLeaveService::class);
        $leave = $service->createLeave([
            'student_id' => $student->id,
            'permission_type' => StudentLeave::TYPE_IZIN,
            'start_date' => '2026-11-04',
            'end_date' => '2026-11-04',
            'reason' => 'Ada acara keluarga di luar kota',
            'applicant_name' => 'Santoso',
        ]);

        $cancelled = $service->cancelLeave($leave);
        $this->assertEquals(StudentLeave::STATUS_CANCELLED, $cancelled->status);
    }
}
