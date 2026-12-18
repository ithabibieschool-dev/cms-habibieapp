<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\BiometricAttendanceLog;
use App\Models\Employee;
use App\Models\EmployeeAttendance;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Setting;
use App\Models\Student;
use App\Models\StudentAttendance;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BiometricAttendanceTransactionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Setting::create(['key' => 'biometric_device_key', 'value' => 'secret-device-key-123']);
    }

    public function test_biometric_ingest_records_student_and_employee_attendance_with_logs(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $grade = GradeLevel::create(['name' => 'Kelas 10', 'level_number' => 10]);
        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $grade->id,
            'name' => '10-A',
            'capacity' => 30,
        ]);

        $student = Student::create([
            'name' => 'Siswa Biometrik',
            'gender' => 'L',
            'nis' => 'BIO1001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
            'grade_level_id' => $grade->id,
        ]);

        $employee = Employee::create([
            'nip' => 'EMP-BIO-01',
            'name' => 'Guru Biometrik',
            'gender' => 'P',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $this->withHeader('X-Device-Key', 'secret-device-key-123')
            ->postJson('/api/v1/biometric/attendance', [
                'device_id' => 'GATE-01',
                'scan_type' => 'rfid',
                'identifier' => 'BIO1001',
                'scanned_at' => '2026-12-09 07:15:00',
            ])
            ->assertOk()
            ->assertJsonPath('status', 'matched')
            ->assertJsonPath('person_type', 'student');

        $this->withHeader('X-Device-Key', 'secret-device-key-123')
            ->postJson('/api/v1/biometric/attendance', [
                'device_id' => 'GATE-01',
                'scan_type' => 'fingerprint',
                'identifier' => 'EMP-BIO-01',
                'scanned_at' => '2026-12-09 07:16:00',
            ])
            ->assertOk()
            ->assertJsonPath('status', 'matched')
            ->assertJsonPath('person_type', 'employee');

        $this->assertDatabaseHas('student_attendances', [
            'student_id' => $student->id,
            'status' => 'hadir',
        ]);
        $this->assertDatabaseHas('employee_attendances', [
            'employee_id' => $employee->id,
            'status' => 'hadir',
        ]);
        $this->assertEquals(2, BiometricAttendanceLog::count());
    }

    public function test_biometric_ingest_rolls_back_attendance_if_log_creation_fails(): void
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $grade = GradeLevel::create(['name' => 'Kelas 10', 'level_number' => 10]);
        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $grade->id,
            'name' => '10-B',
            'capacity' => 30,
        ]);

        $student = Student::create([
            'name' => 'Siswa Rollback',
            'gender' => 'L',
            'nis' => 'BIO9999',
            'learning_type' => 'reguler',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
            'grade_level_id' => $grade->id,
        ]);

        BiometricAttendanceLog::creating(function () {
            throw new \RuntimeException('Simulated log insert failure');
        });

        $this->withHeader('X-Device-Key', 'secret-device-key-123')
            ->postJson('/api/v1/biometric/attendance', [
                'device_id' => 'GATE-01',
                'scan_type' => 'rfid',
                'identifier' => 'BIO9999',
                'scanned_at' => '2026-12-09 07:20:00',
            ])
            ->assertStatus(500);

        $this->assertEquals(0, StudentAttendance::where('student_id', $student->id)->count());
        $this->assertEquals(0, EmployeeAttendance::count());
    }
}
