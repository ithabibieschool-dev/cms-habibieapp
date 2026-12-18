<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\ReportCardSubjectGrade;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentReport;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReportCardDatabaseTest extends TestCase
{
    use RefreshDatabase;

    protected function createBaseData(): array
    {
        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $semester = Semester::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'Semester Ganjil',
            'semester_type' => 'ganjil',
            'semester_number' => 1,
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => '10-A',
            'capacity' => 30,
        ]);

        $student = Student::create([
            'nis' => '1001',
            'nisn' => '0012345678',
            'name' => 'Ahmad Fulan',
            'gender' => 'L',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);

        $subject = Subject::create([
            'code' => 'MAT10',
            'name' => 'Matematika',
            'type' => 'wajib',
            'order' => 1,
            'is_active' => true,
        ]);

        $teacherUser = User::factory()->create();
        $teacher = Employee::create([
            'user_id' => $teacherUser->id,
            'nip' => 'TCH001',
            'name' => 'Siti Rohmah, M.Pd',
            'gender' => 'P',
            'type' => 'guru',
            'is_active' => true,
        ]);

        return compact('academicYear', 'semester', 'gradeLevel', 'schoolClass', 'student', 'subject', 'teacher');
    }

    public function test_can_create_report_card_subject_grade(): void
    {
        $data = $this->createBaseData();

        $grade = ReportCardSubjectGrade::create([
            'student_id' => $data['student']->id,
            'school_class_id' => $data['schoolClass']->id,
            'semester_id' => $data['semester']->id,
            'subject_id' => $data['subject']->id,
            'teacher_id' => $data['teacher']->id,
            'final_score' => 88.50,
            'predicate' => 'B',
            'competence_achieved' => 'Menguasai materi dengan sangat baik',
            'competence_improved' => 'Perlu meningkatkan ketelitian',
            'notes' => 'Aktif dalam diskusi',
            'updated_by_homeroom' => false,
        ]);

        $this->assertDatabaseHas('report_card_subject_grades', [
            'id' => $grade->id,
            'student_id' => $data['student']->id,
            'final_score' => 88.50,
            'predicate' => 'B',
        ]);

        $this->assertEquals($data['student']->id, $grade->student->id);
        $this->assertEquals($data['subject']->id, $grade->subject->id);
    }

    public function test_student_report_supports_custom_columns(): void
    {
        $data = $this->createBaseData();

        $report = StudentReport::create([
            'student_id' => $data['student']->id,
            'school_class_id' => $data['schoolClass']->id,
            'academic_year_id' => $data['academicYear']->id,
            'semester_id' => $data['semester']->id,
            'status' => 'published',
            'format_type' => 'sekolah',
            'paper_size' => 'F4',
            'school_custom_data' => [
                'tahfidz' => 'Juz 30 Mutqin',
                'character_aspects' => [
                    ['aspect' => 'Adab & Sopan Santun', 'score' => 'Sangat Baik'],
                    ['aspect' => 'Kemandirian Belajar', 'score' => 'Baik'],
                ],
            ],
            'extracurricular_data' => [
                ['name' => 'Pramuka', 'score' => 'A', 'description' => 'Sangat aktif'],
            ],
            'attendance_data' => [
                'hadir' => 90,
                'sakit' => 2,
                'izin' => 1,
                'alpa' => 0,
            ],
        ]);

        $this->assertDatabaseHas('student_reports', [
            'id' => $report->id,
            'format_type' => 'sekolah',
            'paper_size' => 'F4',
        ]);

        $fresh = $report->fresh();
        $this->assertIsArray($fresh->school_custom_data);
        $this->assertEquals('Juz 30 Mutqin', $fresh->school_custom_data['tahfidz']);
        $this->assertIsArray($fresh->attendance_data);
        $this->assertEquals(90, $fresh->attendance_data['hadir']);
    }
}
