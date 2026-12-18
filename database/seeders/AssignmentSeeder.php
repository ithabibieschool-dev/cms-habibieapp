<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Database\Seeder;

class AssignmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::first();
        $academicYear = AcademicYear::where('is_active', true)->first();
        $semester = Semester::where('is_active', true)->first();
        $subjects = Subject::where('is_active', true)->get();
        $classes = SchoolClass::all();
        $students = Student::where('status', 'aktif')->take(8)->get();

        if ($subjects->isEmpty() || $students->isEmpty() || !$admin) {
            return;
        }

        $sampleAssignments = [
            [
                'title' => 'Tugas Mandiri 1: Pemodelan Soal Cerita Persamaan Linear',
                'instructions' => "Kerjakan 5 soal studi kasus terlampir. Buatlah variabel, persamaan aljabar, dan langkah penyelesaian sistematisnya.\nKumpulkan dalam bentuk dokumen PDF hasil scan atau ketikan rapi.",
                'submission_type' => 'both',
                'due_date' => now()->addDays(5)->setTime(23, 59),
                'max_score' => 100,
                'status' => 'published',
            ],
            [
                'title' => 'Essay Writing: My Role in Environmental Conservation',
                'instructions' => "Write a 300-word essay about simple actions you can take to preserve the local environment.\nPay attention to the use of Present and Past Tenses.",
                'submission_type' => 'both',
                'due_date' => now()->addDays(2)->setTime(18, 00),
                'max_score' => 100,
                'status' => 'published',
            ],
            [
                'title' => 'Laporan Praktikum Sederhana: Osmosis pada Kentang',
                'instructions' => "Lakukan percobaan osmosis sederhana menggunakan larutan garam dan irisan kentang sesuai panduan modul.\nLaporkan data perubahan panjang kentang dan kesimpulan analisisnya.",
                'submission_type' => 'both',
                'due_date' => now()->subDays(2)->setTime(23, 59), // Lampau
                'max_score' => 100,
                'status' => 'published',
            ],
        ];

        foreach ($sampleAssignments as $index => $assData) {
            $sub = $subjects[$index % $subjects->count()];
            $cls = $classes[$index % $classes->count()] ?? null;

            $assignment = Assignment::create([
                'subject_id' => $sub->id,
                'school_class_id' => $cls?->id,
                'grade_level_id' => $cls?->grade_level_id,
                'teacher_id' => $admin->id,
                'academic_year_id' => $academicYear?->id,
                'semester_id' => $semester?->id,
                'title' => $assData['title'],
                'instructions' => $assData['instructions'],
                'submission_type' => $assData['submission_type'],
                'due_date' => $assData['due_date'],
                'max_score' => $assData['max_score'],
                'status' => $assData['status'],
            ]);

            // Buat submission untuk 4-6 siswa per tugas
            $subStudents = $students->take(rand(4, 6));
            foreach ($subStudents as $sIdx => $student) {
                $isGraded = $sIdx < 2; // 2 pertama sudah dinilai
                $score = $isGraded ? rand(80, 98) : null;
                $feedback = $isGraded
                    ? 'Pengerjaan sangat terstruktur dan runut. Konsep pemodelan variabel sudah dipahami dengan sangat baik!'
                    : null;

                AssignmentSubmission::create([
                    'assignment_id' => $assignment->id,
                    'student_id' => $student->id,
                    'submitted_at' => now()->subHours(rand(2, 48)),
                    'status' => $isGraded ? 'graded' : ($sIdx === 3 ? 'late' : 'submitted'),
                    'content' => "Berikut adalah hasil rangkuman analisis tugas saya untuk {$assignment->title}. Seluruh langkah perhitungan telah diselesaikan sesuai instruksi.",
                    'file_name' => "Tugas_{$student->name}.pdf",
                    'file_size' => 1840000,
                    'score' => $score,
                    'feedback' => $feedback,
                    'graded_at' => $isGraded ? now()->subHours(1) : null,
                    'graded_by' => $isGraded ? $admin->id : null,
                ]);
            }
        }
    }
}
