<?php

namespace Database\Seeders;

use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentReport;
use Illuminate\Database\Seeder;

class ReportCardSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $activeSemester = Semester::where('is_active', true)->first() ?? Semester::first();
        if (!$activeSemester) {
            return;
        }

        $students = Student::where('status', 'aktif')->take(10)->get();

        $sampleNotes = [
            [
                'homeroom' => 'Ananda menunjukkan antusiasme yang tinggi dalam proses belajar dan aktif berdiskusi di kelas.',
                'character' => 'Memiliki sikap santun, berjiwa kepemimpinan, dan selalu menghargai perbedaan teman sebaya.',
                'extra' => 'Pramuka (Sangat Aktif), Robotika (Juara 2 Tingkat Kota)',
            ],
            [
                'homeroom' => 'Prestasi akademis ananda sangat membanggakan. Pertahankan ketelitian dan konsistensi belajarnya.',
                'character' => 'Mandiri, disiplin waktu, dan memiliki integritas yang terpuji dalam setiap kegiatan.',
                'extra' => 'English Debate Club (Anggota Inti), Palang Merah Remaja (PMR)',
            ],
            [
                'homeroom' => 'Ananda memiliki potensi luar biasa pada mata pelajaran numerasi dan sains terapan.',
                'character' => 'Menunjukkan sikap kerja sama tim yang solid dan rajin membantu teman yang membutuhkan.',
                'extra' => 'Klub Sains & Matematika, Bulutangkis',
            ],
            [
                'homeroom' => 'Perlu meningkatkan fokus saat penugasan mandiri agar potensi optimal ananda dapat tersalurkan maksimal.',
                'character' => 'Ceria, ramah, dan memiliki empati sosial yang hangat terhadap lingkungan sekitar.',
                'extra' => 'Seni Musik (Vokal & Gitar), Futsal',
            ],
        ];

        foreach ($students as $index => $student) {
            $classId = $student->current_class_id ?? SchoolClass::first()?->id ?? 1;
            $note = $sampleNotes[$index % count($sampleNotes)];
            $isPublished = $index % 3 !== 2; // 2/3 published, 1/3 draft

            StudentReport::updateOrCreate(
                [
                    'student_id' => $student->id,
                    'semester_id' => $activeSemester->id,
                ],
                [
                    'school_class_id' => $classId,
                    'academic_year_id' => $activeSemester->academic_year_id,
                    'homeroom_notes' => $note['homeroom'],
                    'character_notes' => $note['character'],
                    'extra_curricular_notes' => $note['extra'],
                    'status' => $isPublished ? 'published' : 'draft',
                    'issued_date' => now()->toDateString(),
                ]
            );
        }
    }
}
