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

class ReportCardWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setupSchoolEnvironment(): array
    {
        Permission::findOrCreate('report_cards.generate');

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

        $homeroomUser = User::factory()->create();
        $homeroomUser->givePermissionTo('report_cards.generate');
        $homeroomTeacher = Employee::create([
            'user_id' => $homeroomUser->id,
            'nip' => 'TCH101',
            'name' => 'Ustadz Abdullah, Lc',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $subjectTeacherUser = User::factory()->create();
        $subjectTeacherUser->givePermissionTo('report_cards.generate');
        $subjectTeacher = Employee::create([
            'user_id' => $subjectTeacherUser->id,
            'nip' => 'TCH102',
            'name' => 'Ibu Fatimah, M.Si',
            'gender' => 'P',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $schoolClass = SchoolClass::create([
            'academic_year_id' => $academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $homeroomTeacher->id,
            'name' => '10-Tahfidz',
            'capacity' => 30,
        ]);

        $studentA = Student::create([
            'nis' => '1011',
            'nisn' => '0011223344',
            'name' => 'Muhammad Al-Fatih',
            'gender' => 'L',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);

        $studentB = Student::create([
            'nis' => '1012',
            'nisn' => '0011223345',
            'name' => 'Aisyah Humaira',
            'gender' => 'P',
            'status' => 'aktif',
            'current_class_id' => $schoolClass->id,
        ]);

        $mathSubject = Subject::create([
            'code' => 'MTK10',
            'name' => 'Matematika Peminatan',
            'type' => 'wajib',
            'order' => 1,
            'is_active' => true,
        ]);

        $quranSubject = Subject::create([
            'code' => 'QUR10',
            'name' => 'Tahsin & Tahfidz Al-Quran',
            'type' => 'muatan_lokal',
            'order' => 2,
            'is_active' => true,
        ]);

        return compact(
            'academicYear',
            'semester',
            'gradeLevel',
            'homeroomUser',
            'homeroomTeacher',
            'subjectTeacherUser',
            'subjectTeacher',
            'schoolClass',
            'studentA',
            'studentB',
            'mathSubject',
            'quranSubject'
        );
    }

    public function test_full_report_card_workflow_semi_manual_and_print(): void
    {
        $env = $this->setupSchoolEnvironment();

        // 1. Guru Mapel menginput nilai batch untuk Matematika
        $response = $this->actingAs($env['subjectTeacherUser'])->post(route('report-cards.batch-save-subject-grades'), [
            'school_class_id' => $env['schoolClass']->id,
            'subject_id' => $env['mathSubject']->id,
            'semester_id' => $env['semester']->id,
            'grades' => [
                [
                    'student_id' => $env['studentA']->id,
                    'final_score' => 95,
                    'predicate' => 'A',
                    'competence_achieved' => 'Sangat menguasai konsep aljabar dan kalkulus dasar',
                    'competence_improved' => null,
                ],
                [
                    'student_id' => $env['studentB']->id,
                    'final_score' => 84,
                    'predicate' => 'B',
                    'competence_achieved' => 'Cukup menguasai konsep aljabar',
                    'competence_improved' => 'Perlu ketelitian perhitungan',
                ],
            ],
        ]);
        $response->assertRedirect();

        // 2. Guru Mapel Quran menginput nilai untuk Student A saja (Student B belum)
        $this->actingAs($env['subjectTeacherUser'])->post(route('report-cards.batch-save-subject-grades'), [
            'school_class_id' => $env['schoolClass']->id,
            'subject_id' => $env['quranSubject']->id,
            'semester_id' => $env['semester']->id,
            'grades' => [
                [
                    'student_id' => $env['studentA']->id,
                    'final_score' => 98,
                    'predicate' => 'A',
                    'competence_achieved' => 'Tartil dan tuntas hafalan Juz 30',
                ],
            ],
        ]);

        // 3. Wali Kelas membuka monitoring overview
        $service = app(ReportCardService::class);
        $overview = $service->getClassReportsOverview($env['schoolClass']->id, $env['semester']->id);

        $studentAOverview = collect($overview['students'])->firstWhere('id', $env['studentA']->id);
        $studentBOverview = collect($overview['students'])->firstWhere('id', $env['studentB']->id);

        // Student A has 2/2 subjects filled
        $this->assertEquals(2, $studentAOverview['filled_subjects_count']);
        // Student B has 1/2 subjects filled (toleransi nilai kosong tanpa error)
        $this->assertEquals(1, $studentBOverview['filled_subjects_count']);

        // 4. Wali kelas meninjau dan menyimpan catatan rapor Student A dengan format Standar Sekolah & F4
        $saveReportResponse = $this->actingAs($env['homeroomUser'])->post(route('report-cards.save-notes'), [
            'student_id' => $env['studentA']->id,
            'semester_id' => $env['semester']->id,
            'homeroom_notes' => 'Ananda Al-Fatih berakhlak mulia dan memiliki kepemimpinan kuat.',
            'character_notes' => 'Santun dan disiplin',
            'status' => 'published',
            'format_type' => 'sekolah',
            'paper_size' => 'F4',
            'school_custom_data' => [
                'tahfidz' => 'Juz 30 Mutqin',
                'character_aspects' => [
                    ['id' => '1', 'aspect' => 'Adab & Sopan Santun', 'score' => 'Sangat Baik'],
                    ['id' => '2', 'aspect' => 'Kemandirian Belajar', 'score' => 'Sangat Baik'],
                ],
            ],
            'attendance_data' => [
                'hadir' => 95,
                'sakit' => 1,
                'izin' => 0,
                'alpa' => 0,
            ],
        ]);
        $saveReportResponse->assertRedirect();
        $saveReportResponse->assertSessionHas('success');

        // 5. Verifikasi laporan hasil belajar Student A dan Student B
        $reportA = $service->generateStudentReport($env['studentA']->id, $env['semester']->id);
        $this->assertEquals('sekolah', $reportA['format_type']);
        $this->assertEquals('F4', $reportA['paper_size']);
        $this->assertEquals('Juz 30 Mutqin', $reportA['school_custom_data']['tahfidz']);
        $this->assertEquals(96.5, $reportA['overall_average']); // (95 + 98) / 2

        // Student B: nilai mapel kedua kosong (null), tidak crash, ditampilkan strip (-), rata-rata dibagi total mapel
        $reportB = $service->generateStudentReport($env['studentB']->id, $env['semester']->id);
        $quranScoreB = collect($reportB['subjects'])->firstWhere('subject_id', $env['quranSubject']->id);
        $this->assertNull($quranScoreB['final_score']);
        $this->assertEquals('-', $quranScoreB['predicate']);
        $this->assertEquals(42.0, $reportB['overall_average']); // 84 / 2 total subjects

        // 6. Kunci Snapshot Rapor
        $lockResponse = $this->actingAs($env['homeroomUser'])->post(
            route('report-cards.lock-snapshot', $env['studentA']->id),
            ['semester_id' => $env['semester']->id]
        );
        $lockResponse->assertRedirect();

        $savedReportRecord = StudentReport::where('student_id', $env['studentA']->id)
            ->where('semester_id', $env['semester']->id)
            ->first();
        $this->assertTrue($savedReportRecord->is_locked);
        $this->assertNotNull($savedReportRecord->snapshot_data);
        $this->assertEquals(96.5, $savedReportRecord->snapshot_data['overall_average']);

        // 7. Akses laman cetak show route
        $showResponse = $this->actingAs($env['homeroomUser'])->get(route('report-cards.show', [
            'student' => $env['studentA']->id,
            'semester_id' => $env['semester']->id,
            'format' => 'sekolah',
            'paper' => 'F4',
        ]));
        $showResponse->assertOk();
    }
}

