<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\Subject;
use App\Models\User;
use App\Services\SettingService;
use App\Services\StudentAttendanceService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentQrAttendanceTest extends TestCase
{
    use RefreshDatabase;

    protected AcademicYear $academicYear;
    protected GradeLevel $gradeLevel;
    protected SchoolClass $classA;
    protected SchoolClass $classB;
    protected Student $studentA;
    protected Student $studentB;
    protected Subject $subject;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $this->gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $this->classA = SchoolClass::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => '10-IPA-1',
            'capacity' => 30,
        ]);

        $this->classB = SchoolClass::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $this->gradeLevel->id,
            'name' => '10-IPA-2',
            'capacity' => 30,
        ]);

        $this->studentA = Student::create([
            'name' => 'Ahmad Fikri',
            'gender' => 'L',
            'nis' => '102938',
            'nisn' => '0098765432',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $this->classA->id,
        ]);

        $this->studentB = Student::create([
            'name' => 'Siti Aminah',
            'gender' => 'P',
            'nis' => '102939',
            'nisn' => '0098765433',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $this->classB->id,
        ]);

        $this->subject = Subject::create([
            'code' => 'MAT-10',
            'name' => 'Matematika Wajib',
            'type' => 'wajib',
            'is_active' => true,
        ]);
    }

    public function test_can_scan_qr_url_and_record_daily_attendance_across_classes_on_time(): void
    {
        $settingService = app(SettingService::class);
        $settingService->set('school_start_time', '07:00', 'attendance', 'string');
        $settingService->set('attendance_late_tolerance', 15, 'attendance', 'integer');

        $service = app(StudentAttendanceService::class);

        // Student B (from Class B) scanned while Class A is active on screen in 'harian' mode
        $result = $service->scanQrAttendance(
            rawCode: 'https://sekolah.sch.id/verify-student/0098765433',
            date: '2026-10-29',
            attendanceType: 'harian',
            selectedClassId: $this->classA->id,
            subjectId: null,
            checkInTime: '07:10',
            recordedById: null
        );

        $this->assertTrue($result['success']);
        $this->assertFalse($result['already_recorded']);
        $this->assertEquals('hadir', $result['attendance']['status']);
        $this->assertEquals('07:10', $result['attendance']['check_in']);
        $this->assertEquals($this->studentB->id, $result['student']['id']);
        $this->assertEquals($this->classB->id, $result['student']['class_id']);

        $this->assertDatabaseHas('student_attendances', [
            'student_id' => $this->studentB->id,
            'school_class_id' => $this->classB->id,
            'date' => '2026-10-29',
            'attendance_type' => 'harian',
            'status' => 'hadir',
        ]);
    }

    public function test_marks_late_when_scanned_after_school_start_plus_tolerance_in_daily_mode(): void
    {
        $settingService = app(SettingService::class);
        $settingService->set('school_start_time', '07:00', 'attendance', 'string');
        $settingService->set('attendance_late_tolerance', 15, 'attendance', 'integer');

        $service = app(StudentAttendanceService::class);

        $result = $service->scanQrAttendance(
            rawCode: '102938', // NIS barcode scan
            date: '2026-10-29',
            attendanceType: 'harian',
            selectedClassId: $this->classA->id,
            subjectId: null,
            checkInTime: '07:22',
            recordedById: null
        );

        $this->assertTrue($result['success']);
        $this->assertFalse($result['already_recorded']);
        $this->assertEquals('terlambat', $result['attendance']['status']);
        $this->assertEquals('07:22', $result['attendance']['check_in']);
    }

    public function test_prevents_duplicate_overwrite_when_student_already_scanned(): void
    {
        $service = app(StudentAttendanceService::class);

        $firstScan = $service->scanQrAttendance(
            rawCode: '0098765432',
            date: '2026-10-29',
            attendanceType: 'harian',
            selectedClassId: $this->classA->id,
            subjectId: null,
            checkInTime: '06:55',
            recordedById: null
        );

        $this->assertFalse($firstScan['already_recorded']);

        $secondScan = $service->scanQrAttendance(
            rawCode: '0098765432',
            date: '2026-10-29',
            attendanceType: 'harian',
            selectedClassId: $this->classA->id,
            subjectId: null,
            checkInTime: '07:35',
            recordedById: null
        );

        $this->assertTrue($secondScan['already_recorded']);
        $this->assertEquals('hadir', $secondScan['attendance']['status']);
        $this->assertEquals('06:55', $secondScan['attendance']['check_in']);
    }

    public function test_subject_session_mode_rejects_student_from_different_class(): void
    {
        $service = app(StudentAttendanceService::class);

        $result = $service->scanQrAttendance(
            rawCode: '0098765433', // Student B is in Class B
            date: '2026-10-29',
            attendanceType: 'mapel',
            selectedClassId: $this->classA->id, // Scanning for Class A
            subjectId: $this->subject->id,
            checkInTime: '08:05',
            recordedById: null
        );

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('10-IPA-2', $result['message']);
    }

    public function test_http_endpoint_records_qr_scan_for_authorized_user(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Superadmin');

        $response = $this->actingAs($admin)->postJson(route('student-attendances.scan-qr'), [
            'qr_code' => 'https://sekolah.sch.id/verify-student/0098765432',
            'date' => '2026-10-29',
            'attendance_type' => 'harian',
            'school_class_id' => $this->classA->id,
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('student.nisn', '0098765432');
    }
}

