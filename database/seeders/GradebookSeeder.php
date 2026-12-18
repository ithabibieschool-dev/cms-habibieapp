<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\Assessment;
use App\Models\Employee;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentGrade;
use App\Models\Subject;
use Illuminate\Database\Seeder;

class GradebookSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $activeYear = AcademicYear::where('is_active', true)->first();
        if (!$activeYear) return;

        $activeSemester = Semester::where('academic_year_id', $activeYear->id)
            ->where('is_active', true)
            ->first() ?? Semester::first();

        $class = SchoolClass::first();
        $subject = Subject::first();
        $teacher = Employee::where('type', 'guru')->first();

        if (!$class || !$subject || !$activeSemester) return;

        $assessmentsData = [
            [
                'title' => 'Tugas 1: Konsep Dasar & Pemahaman Teori',
                'type' => 'formatif',
                'weight' => 15.00,
                'max_score' => 100.00,
                'passing_score' => 75.00,
                'date' => '2026-08-10',
                'description' => 'Tugas pemahaman materi bab 1',
            ],
            [
                'title' => 'Kuis 1: Latihan Soal & Analisis Kasus',
                'type' => 'formatif',
                'weight' => 15.00,
                'max_score' => 100.00,
                'passing_score' => 75.00,
                'date' => '2026-08-25',
                'description' => 'Kuis harian untuk evaluasi bab 2',
            ],
            [
                'title' => 'Proyek / Portofolio Praktik Mandiri',
                'type' => 'formatif',
                'weight' => 20.00,
                'max_score' => 100.00,
                'passing_score' => 75.00,
                'date' => '2026-09-15',
                'description' => 'Karya proyek kreatif kelompok / mandiri',
            ],
            [
                'title' => 'Sumatif Tengah Semester (STS)',
                'type' => 'sumatif',
                'weight' => 25.00,
                'max_score' => 100.00,
                'passing_score' => 75.00,
                'date' => '2026-09-30',
                'description' => 'Evaluasi capaian tengah semester ganjil',
            ],
            [
                'title' => 'Sumatif Akhir Semester (SAS)',
                'type' => 'sumatif',
                'weight' => 25.00,
                'max_score' => 100.00,
                'passing_score' => 75.00,
                'date' => '2026-11-20',
                'description' => 'Ujian akhir penentu kompetensi semester',
            ],
        ];

        $students = Student::where('status', 'aktif')->get();

        foreach ($assessmentsData as $assItem) {
            $assessment = Assessment::updateOrCreate(
                [
                    'school_class_id' => $class->id,
                    'subject_id' => $subject->id,
                    'semester_id' => $activeSemester->id,
                    'title' => $assItem['title'],
                ],
                array_merge($assItem, [
                    'academic_year_id' => $activeYear->id,
                    'teacher_id' => $teacher?->id,
                ])
            );

            // Isi nilai contoh untuk siswa
            foreach ($students as $index => $student) {
                // Generate skor realistis antara 70 - 95
                $baseScores = [88.5, 92.0, 78.0, 84.0, 95.0, 72.0, 80.0];
                $score = $baseScores[($index + $assessment->id) % count($baseScores)];

                StudentGrade::updateOrCreate(
                    [
                        'assessment_id' => $assessment->id,
                        'student_id' => $student->id,
                    ],
                    [
                        'score' => $score,
                        'feedback' => $score >= 75 ? 'Pencapaian kompetensi sangat baik' : 'Perlu penguatan pada konsep dasar',
                    ]
                );
            }
        }
    }
}
