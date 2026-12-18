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
use App\Services\ReportCardService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class ReportCardServiceTest extends TestCase
{
    use RefreshDatabase;

    protected function setupTestData(): array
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

        $teacherUser = User::factory()->create();
        $teacher = Employee::create([
            'user_id' => $teacherUser->id,
            'nip' => 'TCH001',
            'name' => 'Budi Santoso, M.Pd',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $teacher->id,
            'name' => '10-IPA',
            'capacity' => 30,
        ]);

        $student1 = Student::create([
            'nis' => '1001',
            'nisn' => '0012345678',
            'name' => 'Ahmad Fulan',
            'gender' => 'L',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);

        $student2 = Student::create([
            'nis' => '1002',
            'nisn' => '0012345679',
            'name' => 'Fatimah Az-Zahra',
            'gender' => 'P',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);

        $subject = Subject::create([
            'code' => 'FIS10',
            'name' => 'Fisika',
            'type' => 'wajib',
            'order' => 1,
            'is_active' => true,
        ]);

        return compact('academicYear', 'semester', 'gradeLevel', 'schoolClass', 'student1', 'student2', 'subject', 'teacher', 'teacherUser');
    }

    public function test_batch_save_subject_grades_and_overview_calculation(): void
    {
        $data = $this->setupTestData();
        $service = app(ReportCardService::class);

        $savedCount = $service->batchSaveSubjectGrades(
            $data['schoolClass']->id,
            $data['subject']->id,
            $data['semester']->id,
            $data['teacher']->id,
            [
                [
                    'student_id' => $data['student1']->id,
                    'final_score' => 92,
                    'predicate' => 'A',
                    'competence_achieved' => 'Sangat menguasai konsep gerak lurus dan dinamika partikel',
                    'competence_improved' => null,
                ],
                [
                    'student_id' => $data['student2']->id,
                    'final_score' => 78,
                    'predicate' => 'C',
                    'competence_achieved' => 'Cukup menguasai konsep gerak lurus',
                    'competence_improved' => 'Perlu bimbingan perhitungan vektor',
                ],
            ]
        );

        $this->assertEquals(2, $savedCount);

        // Verify overview
        $overview = $service->getClassReportsOverview($data['schoolClass']->id, $data['semester']->id);
        $this->assertCount(2, $overview['students']);

        $std1Item = collect($overview['students'])->firstWhere('id', $data['student1']->id);
        $this->assertEquals(1, $std1Item['filled_subjects_count']);
        $this->assertEquals(92, $std1Item['subject_grades_map'][$data['subject']->id]['final_score']);
        $this->assertEquals('A', $std1Item['subject_grades_map'][$data['subject']->id]['predicate']);

        // Verify single student complete report
        $reportData = $service->generateStudentReport($data['student1']->id, $data['semester']->id);
        $this->assertEquals(92, $reportData['overall_average']);
        $sub1Score = collect($reportData['subjects'])->firstWhere('subject_id', $data['subject']->id);
        $this->assertEquals(92, $sub1Score['final_score']);
        $this->assertEquals('A', $sub1Score['predicate']);
        $this->assertStringContainsString('Sangat menguasai konsep gerak lurus', $sub1Score['competence_achieved']);
    }

    public function test_homeroom_can_modify_subject_grade_and_save_report(): void
    {
        $data = $this->setupTestData();
        $service = app(ReportCardService::class);

        // Initial teacher input
        $service->batchSaveSubjectGrades(
            $data['schoolClass']->id,
            $data['subject']->id,
            $data['semester']->id,
            $data['teacher']->id,
            [
                [
                    'student_id' => $data['student1']->id,
                    'final_score' => 80,
                    'predicate' => 'B',
                ]
            ]
        );

        // Homeroom adjusts the score and adds notes
        $report = $service->saveStudentReportNotes(
            $data['student1']->id,
            $data['semester']->id,
            [
                'homeroom_notes' => 'Ananda Ahmad sangat tekun dan santun.',
                'format_type' => 'sekolah',
                'paper_size' => 'F4',
                'status' => 'published',
                'school_custom_data' => [
                    'tahfidz' => 'Juz 29',
                ],
                'subject_grades' => [
                    [
                        'subject_id' => $data['subject']->id,
                        'final_score' => 85,
                        'predicate' => 'B',
                        'competence_achieved' => 'Peningkatan pemahaman materi',
                    ]
                ],
            ]
        );

        $this->assertEquals('sekolah', $report->format_type);
        $this->assertEquals('F4', $report->paper_size);

        $gradeRecord = ReportCardSubjectGrade::where('student_id', $data['student1']->id)
            ->where('subject_id', $data['subject']->id)
            ->first();

        $this->assertEquals(85, $gradeRecord->final_score);
        $this->assertTrue($gradeRecord->updated_by_homeroom);
    }

    public function test_controller_routes_and_settings(): void
    {
        $data = $this->setupTestData();
        Permission::findOrCreate('report_cards.generate');
        $user = User::factory()->create();
        $user->givePermissionTo('report_cards.generate');

        // Test settings update
        $response = $this->actingAs($user)->post(route('report-cards.settings'), [
            'settings' => [
                'national' => [
                    'default_paper_size' => 'A4',
                    'show_kkm' => true,
                ],
                'school' => [
                    'default_paper_size' => 'F4',
                    'character_aspects' => [
                        ['id' => 'c1', 'name' => 'Adab & Akhlak Terpuji'],
                    ],
                ],
            ],
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $service = app(ReportCardService::class);
        $settings = $service->getReportCardSettings();
        $this->assertEquals('F4', $settings['school']['default_paper_size']);
        $this->assertEquals('Adab & Akhlak Terpuji', $settings['school']['character_aspects'][0]['name']);
    }
}

