<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Assessment;
use App\Models\CbtExam;
use App\Models\CbtExamAttempt;
use App\Models\CbtQuestion;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentGrade;
use App\Models\Subject;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CbtExamEngineTest extends TestCase
{
    use RefreshDatabase;

    protected User $teacherUser;
    protected User $studentUser;
    protected Employee $teacher;
    protected AcademicYear $academicYear;
    protected Semester $semester;
    protected SchoolClass $schoolClass;
    protected Subject $subject;
    protected Assessment $assessment;
    protected Student $student;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->teacherUser = User::factory()->create(['name' => 'Dr. Budi Hartono']);
        $this->teacherUser->assignRole('Guru');

        $this->teacher = Employee::create([
            'user_id' => $this->teacherUser->id,
            'nip' => '198501012010011005',
            'name' => 'Dr. Budi Hartono',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $this->academicYear = AcademicYear::create([
            'name' => '2026/2027',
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
            'name' => 'Kelas 9',
            'level_number' => 9,
        ]);

        $this->schoolClass = SchoolClass::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $this->teacher->id,
            'name' => 'IX Sains',
            'capacity' => 30,
        ]);

        $this->subject = Subject::create([
            'code' => 'BIO-09',
            'name' => 'Biologi Molekuler',
            'is_active' => true,
        ]);

        $this->assessment = Assessment::create([
            'academic_year_id' => $this->academicYear->id,
            'school_class_id' => $this->schoolClass->id,
            'subject_id' => $this->subject->id,
            'semester_id' => $this->semester->id,
            'title' => 'Sumatif Tengah Semester (CBT)',
            'type' => 'uts',
            'weight' => 40,
            'max_score' => 100,
        ]);

        $this->studentUser = User::factory()->create(['name' => 'Sansa Stark']);
        $this->studentUser->assignRole('Siswa');

        $this->student = Student::create([
            'user_id' => $this->studentUser->id,
            'nis' => '20260901',
            'nisn' => '0091122334',
            'name' => 'Sansa Stark',
            'gender' => 'P',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'current_class_id' => $this->schoolClass->id,
        ]);
    }

    public function test_can_create_multi_format_cbt_exam_submit_answers_grade_essay_and_sync_to_gradebook(): void
    {
        // 1. Guru membuat sesi ujian CBT yang terhubung ke Assessment Buku Nilai
        $createRes = $this->actingAs($this->teacherUser)->post(route('cbt.exams.store'), [
            'title' => 'UTS Biologi Molekuler Berbasis CBT',
            'subject_id' => $this->subject->id,
            'school_class_id' => $this->schoolClass->id,
            'semester_id' => $this->semester->id,
            'assessment_id' => $this->assessment->id,
            'duration_minutes' => 60,
            'randomize_questions' => true,
            'randomize_options' => true,
            'max_tab_switches' => 3,
            'require_fullscreen' => true,
            'passing_score' => 75,
            'status' => 'published',
            'token' => 'BIO2026',
        ]);
        $createRes->assertRedirect();

        $exam = CbtExam::where('token', 'BIO2026')->firstOrFail();

        // 2. Guru menambahkan 4 format soal (Total 100 poin: PG 25, Jamak 25, Menjodohkan 25, Esai 25)
        // 2a. Pilihan Ganda (25 poin)
        $this->actingAs($this->teacherUser)->post(route('cbt.questions.store', $exam->id), [
            'question_type' => 'multiple_choice',
            'question_text' => 'Organel sel yang berfungsi sebagai tempat respirasi aerob adalah...',
            'options' => [
                ['key' => 'A', 'text' => 'Ribosom'],
                ['key' => 'B', 'text' => 'Mitokondria'],
                ['key' => 'C', 'text' => 'Lisosom'],
                ['key' => 'D', 'text' => 'Badan Golgi'],
            ],
            'correct_answer' => 'B',
            'points' => 25,
        ])->assertRedirect();

        // 2b. Pilihan Jamak / Multiple Answer (25 poin)
        $this->actingAs($this->teacherUser)->post(route('cbt.questions.store', $exam->id), [
            'question_type' => 'multiple_answer',
            'question_text' => 'Manakah basa nitrogen yang termasuk golongan Purin pada DNA?',
            'options' => [
                ['key' => 'A', 'text' => 'Adenin'],
                ['key' => 'B', 'text' => 'Timin'],
                ['key' => 'C', 'text' => 'Guanin'],
                ['key' => 'D', 'text' => 'Sitosin'],
            ],
            'correct_answer' => ['A', 'C'],
            'points' => 25,
        ])->assertRedirect();

        // 2c. Menjodohkan / Matching (25 poin)
        $this->actingAs($this->teacherUser)->post(route('cbt.questions.store', $exam->id), [
            'question_type' => 'matching',
            'question_text' => 'Pasangkan enzim pencernaan berikut dengan fungsinya yang tepat:',
            'options' => [
                ['left_key' => '1', 'left_text' => 'Amilase', 'right_key' => 'X', 'right_text' => 'Mengubah amilum menjadi maltosa'],
                ['left_key' => '2', 'left_text' => 'Pepsin', 'right_key' => 'Y', 'right_text' => 'Mengubah protein menjadi pepton'],
            ],
            'correct_answer' => ['1' => 'X', '2' => 'Y'],
            'points' => 25,
        ])->assertRedirect();

        // 2d. Esai / Essay (25 poin)
        $this->actingAs($this->teacherUser)->post(route('cbt.questions.store', $exam->id), [
            'question_type' => 'essay',
            'question_text' => 'Jelaskan perbedaan utama antara replikasi DNA dan transkripsi RNA!',
            'points' => 25,
        ])->assertRedirect();

        $questions = CbtQuestion::where('cbt_exam_id', $exam->id)->orderBy('id')->get();
        $this->assertCount(4, $questions);

        // 3. Siswa memulai ujian dengan token BIO2026
        $startRes = $this->actingAs($this->studentUser)->post(route('cbt.exams.start', $exam->id), [
            'token' => 'BIO2026',
        ]);
        $startRes->assertRedirect();

        $attempt = CbtExamAttempt::where('cbt_exam_id', $exam->id)
            ->where('student_id', $this->student->id)
            ->firstOrFail();

        $this->assertEquals('ongoing', $attempt->status);
        $this->assertCount(4, $attempt->question_order);

        // 3b. Siswa melakukan autosave jawaban butir soal #1
        $autosaveRes = $this->actingAs($this->studentUser)->post(route('cbt.attempts.save-answer', $attempt->id), [
            'cbt_question_id' => $questions[0]->id,
            'answer_value' => 'B',
        ]);
        $autosaveRes->assertOk();

        // 4. Siswa mengumpulkan jawaban (3 soal objektif benar semua = 75 poin, + 1 esai)
        $submitRes = $this->actingAs($this->studentUser)->post(route('cbt.attempts.submit', $attempt->id), [
            'answers' => [
                $questions[0]->id => 'B',
                $questions[1]->id => ['C', 'A'], // urutan berbeda tetap dinilai benar
                $questions[2]->id => ['1' => 'X', '2' => 'Y'],
                $questions[3]->id => 'Replikasi menggandakan seluruh untai DNA, sedangkan transkripsi menyalin segmen gen menjadi mRNA.',
            ],
        ]);
        $submitRes->assertRedirect();

        $attempt->refresh();
        $this->assertEquals('submitted', $attempt->status);
        $this->assertEquals(75.0, (float) $attempt->objective_score);
        $this->assertEquals(75.0, (float) $attempt->final_score);

        // Pastikan nilai sementara (75) sudah tersinkron ke Buku Nilai (StudentGrade)
        $gradeRecord = StudentGrade::where('assessment_id', $this->assessment->id)
            ->where('student_id', $this->student->id)
            ->firstOrFail();
        $this->assertEquals(75.0, (float) $gradeRecord->score);

        // 5. Guru mengoreksi jawaban esai dan memberi 20 dari 25 poin -> Nilai akhir menjadi 95.0 & otomatis update Buku Nilai
        $gradeEssayRes = $this->actingAs($this->teacherUser)->post(route('cbt.attempts.grade-essay', $attempt->id), [
            'grades' => [
                [
                    'cbt_question_id' => $questions[3]->id,
                    'points_earned' => 20,
                    'teacher_feedback' => 'Penjelasan sangat tepat dan sistematis.',
                ],
            ],
        ]);
        $gradeEssayRes->assertRedirect();

        $attempt->refresh();
        $gradeRecord->refresh();

        $this->assertEquals('graded', $attempt->status);
        $this->assertEquals(20.0, (float) $attempt->essay_score);
        $this->assertEquals(95.0, (float) $attempt->final_score);
        $this->assertEquals(95.0, (float) $gradeRecord->score);
    }

    public function test_anti_cheat_tab_switch_detector_auto_locks_attempt_when_limit_reached(): void
    {
        $exam = CbtExam::create([
            'title' => 'Kuis Harian Fisika Anti-Curang',
            'subject_id' => $this->subject->id,
            'school_class_id' => $this->schoolClass->id,
            'semester_id' => $this->semester->id,
            'teacher_id' => $this->teacher->id,
            'duration_minutes' => 30,
            'max_tab_switches' => 2,
            'require_fullscreen' => true,
            'passing_score' => 75,
            'status' => 'published',
            'token' => 'FIS99',
        ]);

        CbtQuestion::create([
            'cbt_exam_id' => $exam->id,
            'question_type' => 'multiple_choice',
            'question_text' => 'Satuan SI untuk gaya adalah...',
            'options' => [
                ['key' => 'A', 'text' => 'Joule'],
                ['key' => 'B', 'text' => 'Newton'],
            ],
            'correct_answer' => 'B',
            'points' => 100,
        ]);

        $this->actingAs($this->studentUser)->post(route('cbt.exams.start', $exam->id), [
            'token' => 'FIS99',
        ])->assertRedirect();

        $attempt = CbtExamAttempt::where('cbt_exam_id', $exam->id)
            ->where('student_id', $this->student->id)
            ->firstOrFail();

        // Pelanggaran 1: Pindah tab browser -> masih ongoing (1/2)
        $this->actingAs($this->studentUser)->post(route('cbt.attempts.violation', $attempt->id), [
            'violation_type' => 'tab_switch',
            'details' => 'Siswa berpindah tab browser',
        ])->assertRedirect();

        $attempt->refresh();
        $this->assertEquals(1, $attempt->tab_switch_count);
        $this->assertEquals('ongoing', $attempt->status);

        // Pelanggaran 2: Mencapai batas max_tab_switches (2/2) -> otomatis dikunci / auto-submitted!
        $this->actingAs($this->studentUser)->post(route('cbt.attempts.violation', $attempt->id), [
            'violation_type' => 'fullscreen_exit',
            'details' => 'Siswa keluar dari mode layar penuh',
        ])->assertRedirect();

        $attempt->refresh();
        $this->assertEquals(2, $attempt->tab_switch_count);
        $this->assertEquals('disqualified', $attempt->status);
        $this->assertNotNull($attempt->submitted_at);

        // Siswa yang telah didiskualifikasi TIDAK DAPAT mengumpulkan jawaban lagi
        $blockedSubmitRes = $this->actingAs($this->studentUser)->post(route('cbt.attempts.submit', $attempt->id), [
            'answers' => [
                1 => 'B',
            ],
        ]);
        $blockedSubmitRes->assertSessionHasErrors('attempt');
    }
}
