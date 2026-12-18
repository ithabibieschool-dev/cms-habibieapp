<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Assessment;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentGrade;
use App\Models\StudentReport;
use App\Models\Subject;
use App\Models\User;
use App\Services\GradebookService;
use App\Services\ReportCardService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GradingTreeAndReportSnapshotTest extends TestCase
{
    use RefreshDatabase;

    protected User $teacherUser;
    protected Employee $teacher;
    protected AcademicYear $academicYear;
    protected Semester $semester;
    protected SchoolClass $schoolClass;
    protected Subject $subject;
    protected Student $student;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->teacherUser = User::factory()->create(['name' => 'Hendra Wijaya, M.Pd.']);
        $this->teacherUser->assignRole('Guru');

        $this->teacher = Employee::create([
            'user_id' => $this->teacherUser->id,
            'nip' => '198805052015011001',
            'name' => 'Hendra Wijaya, M.Pd.',
            'gender' => 'L',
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
            'name' => 'Kelas 8',
            'level_number' => 8,
        ]);

        $this->schoolClass = SchoolClass::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $this->teacher->id,
            'name' => 'VIII Inovasi',
            'capacity' => 25,
        ]);

        $this->subject = Subject::create([
            'code' => 'FIS-08',
            'name' => 'Fisika Terapan',
            'category' => 'umum',
            'default_hours_per_week' => 3,
            'is_active' => true,
        ]);

        Schedule::create([
            'academic_year_id' => $this->academicYear->id,
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'employee_id' => $this->teacher->id,
            'day_of_week' => 'selasa',
            'start_time' => '08:00:00',
            'end_time' => '10:00:00',
            'is_active' => true,
        ]);

        $this->student = Student::create([
            'nis' => '202608001',
            'nisn' => '0088899901',
            'name' => 'Dimas Anggara',
            'gender' => 'L',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'current_class_id' => $this->schoolClass->id,
        ]);
    }

    public function test_grading_tree_engine_calculates_parent_subcomponents_and_drops_lowest_score(): void
    {
        // Buat Komponen Induk: Tugas Formatif (bobot 60%, drop_lowest_count = 1)
        $this->actingAs($this->teacherUser)->post(route('gradebook.assessments.store'), [
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'semester_id' => $this->semester->id,
            'academic_year_id' => $this->academicYear->id,
            'title' => 'Induk Tugas Formatif',
            'type' => 'formatif',
            'weight' => 60,
            'max_score' => 100,
            'passing_score' => 75,
            'drop_lowest_count' => 1,
        ])->assertRedirect();

        $parentAssessment = Assessment::where('title', 'Induk Tugas Formatif')->firstOrFail();
        $this->assertEquals(1, $parentAssessment->drop_lowest_count);

        // Buat 3 Sub-Komponen di bawah Induk Tugas Formatif
        $sub1 = Assessment::create([
            'academic_year_id' => $this->academicYear->id,
            'semester_id' => $this->semester->id,
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'teacher_id' => $this->teacher->id,
            'parent_id' => $parentAssessment->id,
            'title' => 'Kuis Bab 1',
            'type' => 'formatif',
            'weight' => 1,
            'max_score' => 100,
            'passing_score' => 75,
        ]);

        $sub2 = Assessment::create([
            'academic_year_id' => $this->academicYear->id,
            'semester_id' => $this->semester->id,
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'teacher_id' => $this->teacher->id,
            'parent_id' => $parentAssessment->id,
            'title' => 'Kuis Bab 2',
            'type' => 'formatif',
            'weight' => 1,
            'max_score' => 100,
            'passing_score' => 75,
        ]);

        $sub3 = Assessment::create([
            'academic_year_id' => $this->academicYear->id,
            'semester_id' => $this->semester->id,
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'teacher_id' => $this->teacher->id,
            'parent_id' => $parentAssessment->id,
            'title' => 'Praktikum Lab',
            'type' => 'formatif',
            'weight' => 1,
            'max_score' => 100,
            'passing_score' => 75,
        ]);

        // Buat Komponen Sumatif Mandiri (UAS bobot 40%)
        $uas = Assessment::create([
            'academic_year_id' => $this->academicYear->id,
            'semester_id' => $this->semester->id,
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'teacher_id' => $this->teacher->id,
            'parent_id' => null,
            'title' => 'SAS / UAS',
            'type' => 'sumatif',
            'weight' => 40,
            'max_score' => 100,
            'passing_score' => 75,
        ]);

        // Input nilai Dimas:
        // Sub 1 = 50 (terendah, akan di-drop oleh drop_lowest_count = 1)
        // Sub 2 = 80
        // Sub 3 = 100
        // Maka nilai Induk Tugas Formatif = rata-rata(80, 100) = 90.0
        // Nilai UAS = 85.0
        // Maka Nilai Akhir = (90 * 60 + 85 * 40) / 100 = (5400 + 3400) / 100 = 88.0
        StudentGrade::updateOrCreate(['assessment_id' => $sub1->id, 'student_id' => $this->student->id], ['score' => 50]);
        StudentGrade::updateOrCreate(['assessment_id' => $sub2->id, 'student_id' => $this->student->id], ['score' => 80]);
        StudentGrade::updateOrCreate(['assessment_id' => $sub3->id, 'student_id' => $this->student->id], ['score' => 100]);
        StudentGrade::updateOrCreate(['assessment_id' => $uas->id, 'student_id' => $this->student->id], ['score' => 85]);

        /** @var GradebookService $gradebookService */
        $gradebookService = app(GradebookService::class);
        $data = $gradebookService->getGradebook($this->schoolClass->id, $this->subject->id, $this->semester->id);

        $studentRow = collect($data['students'])->firstWhere('id', $this->student->id);
        $this->assertNotNull($studentRow);
        $this->assertEquals(90.0, (float) $studentRow['grades'][$parentAssessment->id]['score']);
        $this->assertEquals(88.0, (float) $studentRow['final_score']);
    }

    public function test_attendance_percentage_automatically_syncs_into_assessment_component(): void
    {
        // Catat 4 sesi presensi siswa: 3 hadir, 1 alpa -> (3 / 4) * 100 = 75.0
        StudentAttendance::create([
            'student_id' => $this->student->id,
            'school_class_id' => $this->schoolClass->id,
            'academic_year_id' => $this->academicYear->id,
            'attendance_type' => 'harian',
            'date' => '2026-10-01',
            'status' => 'hadir',
        ]);
        StudentAttendance::create([
            'student_id' => $this->student->id,
            'school_class_id' => $this->schoolClass->id,
            'academic_year_id' => $this->academicYear->id,
            'attendance_type' => 'harian',
            'date' => '2026-10-02',
            'status' => 'hadir',
        ]);
        StudentAttendance::create([
            'student_id' => $this->student->id,
            'school_class_id' => $this->schoolClass->id,
            'academic_year_id' => $this->academicYear->id,
            'attendance_type' => 'harian',
            'date' => '2026-10-03',
            'status' => 'terlambat', // terlambat tetap dihitung hadir di kelas
        ]);
        StudentAttendance::create([
            'student_id' => $this->student->id,
            'school_class_id' => $this->schoolClass->id,
            'academic_year_id' => $this->academicYear->id,
            'attendance_type' => 'harian',
            'date' => '2026-10-04',
            'status' => 'alpa',
        ]);

        // Buat komponen penilaian dengan is_attendance_synced = true
        $this->actingAs($this->teacherUser)->post(route('gradebook.assessments.store'), [
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'semester_id' => $this->semester->id,
            'academic_year_id' => $this->academicYear->id,
            'title' => 'Nilai Presensi Kehadiran',
            'type' => 'formatif',
            'weight' => 20,
            'max_score' => 100,
            'passing_score' => 75,
            'is_attendance_synced' => true,
        ])->assertRedirect();

        $attendanceAssessment = Assessment::where('title', 'Nilai Presensi Kehadiran')->firstOrFail();
        $this->assertTrue((bool) $attendanceAssessment->is_attendance_synced);

        $grade = StudentGrade::where('assessment_id', $attendanceAssessment->id)
            ->where('student_id', $this->student->id)
            ->firstOrFail();

        $this->assertEquals(75.0, (float) $grade->score);
    }

    public function test_locking_report_card_creates_immutable_snapshot(): void
    {
        $assessment = Assessment::create([
            'academic_year_id' => $this->academicYear->id,
            'semester_id' => $this->semester->id,
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'teacher_id' => $this->teacher->id,
            'title' => 'Ujian Akhir Fisika',
            'type' => 'sumatif',
            'weight' => 100,
            'max_score' => 100,
            'passing_score' => 75,
        ]);

        $grade = StudentGrade::create([
            'assessment_id' => $assessment->id,
            'student_id' => $this->student->id,
            'score' => 92,
        ]);

        // Kunci arsip (snapshot) rapor siswa
        $this->actingAs($this->teacherUser)->post(route('report-cards.lock-snapshot', $this->student->id), [
            'semester_id' => $this->semester->id,
        ])->assertRedirect();

        $report = StudentReport::where('student_id', $this->student->id)
            ->where('semester_id', $this->semester->id)
            ->firstOrFail();

        $this->assertTrue((bool) $report->is_locked);
        $this->assertNotNull($report->snapshot_data);

        // Sekarang ubah nilai di database menjadi 50 (simulasi perubahan kurikulum/nilai di masa depan)
        $grade->update(['score' => 50]);

        /** @var ReportCardService $reportService */
        $reportService = app(ReportCardService::class);
        $compiled = $reportService->generateStudentReport($this->student->id, $this->semester->id);

        // Karena rapor sudah dikunci (snapshot), nilai yang tampil di rapor harus tetap 92.0 (bukan 50.0)
        $fisikaRow = collect($compiled['subjects'])->firstWhere('subject_id', $this->subject->id);
        $this->assertEquals(92.0, (float) $fisikaRow['final_score']);
        $this->assertEquals('A', $fisikaRow['predicate']);
    }
}
