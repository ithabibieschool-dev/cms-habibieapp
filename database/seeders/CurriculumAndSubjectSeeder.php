<?php

namespace Database\Seeders;

use App\Models\Curriculum;
use App\Models\GradeLevel;
use App\Models\Subject;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CurriculumAndSubjectSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::transaction(function () {
            // 1. Curriculums
            $km = Curriculum::firstOrCreate(
                ['code' => 'KM'],
                [
                    'name' => 'Kurikulum Merdeka',
                    'description' => 'Kurikulum nasional berbasis kompetensi dan penguatan profil pelajar Pancasila.',
                    'is_active' => true,
                ]
            );

            $hs = Curriculum::firstOrCreate(
                ['code' => 'HS-IEP'],
                [
                    'name' => 'Kurikulum Mandiri Homeschooling (IEP)',
                    'description' => 'Kurikulum individual fleksibel berbasis minat, bakat, dan portofolio mandiri.',
                    'is_active' => true,
                ]
            );

            // 2. Subjects definition
            $subjectsData = [
                // Kurikulum Merdeka
                ['curriculum_id' => $km->id, 'code' => 'MTK-01', 'name' => 'Matematika', 'type' => 'wajib', 'order' => 1],
                ['curriculum_id' => $km->id, 'code' => 'BIN-01', 'name' => 'Bahasa Indonesia', 'type' => 'wajib', 'order' => 2],
                ['curriculum_id' => $km->id, 'code' => 'ENG-01', 'name' => 'Bahasa Inggris', 'type' => 'wajib', 'order' => 3],
                ['curriculum_id' => $km->id, 'code' => 'IPA-01', 'name' => 'Ilmu Pengetahuan Alam (IPA)', 'type' => 'wajib', 'order' => 4],
                ['curriculum_id' => $km->id, 'code' => 'IPS-01', 'name' => 'Ilmu Pengetahuan Sosial (IPS)', 'type' => 'wajib', 'order' => 5],
                ['curriculum_id' => $km->id, 'code' => 'PAI-01', 'name' => 'Pendidikan Agama & Budi Pekerti', 'type' => 'wajib', 'order' => 6],
                ['curriculum_id' => $km->id, 'code' => 'PKN-01', 'name' => 'Pendidikan Pancasila', 'type' => 'wajib', 'order' => 7],
                ['curriculum_id' => $km->id, 'code' => 'PJOK-01', 'name' => 'Pendidikan Jasmani & Olahraga', 'type' => 'wajib', 'order' => 8],
                ['curriculum_id' => $km->id, 'code' => 'TIK-01', 'name' => 'Informatika & Literasi Digital', 'type' => 'pilihan', 'order' => 9],
                ['curriculum_id' => $km->id, 'code' => 'SENI-01', 'name' => 'Seni Budaya & Prakarya', 'type' => 'pilihan', 'order' => 10],

                // Homeschooling & IEP
                ['curriculum_id' => $hs->id, 'code' => 'IEP-01', 'name' => 'Proyek Portofolio Mandiri', 'type' => 'mandiri_iep', 'order' => 11],
                ['curriculum_id' => $hs->id, 'code' => 'LIFESKILL-01', 'name' => 'Keterampilan Hidup & Karakter', 'type' => 'mandiri_iep', 'order' => 12],
            ];

            $grade10 = GradeLevel::where('level_number', 10)->first();

            foreach ($subjectsData as $s) {
                $subject = Subject::firstOrCreate(
                    ['code' => $s['code']],
                    [
                        'curriculum_id' => $s['curriculum_id'],
                        'name' => $s['name'],
                        'type' => $s['type'],
                        'order' => $s['order'],
                        'is_active' => true,
                    ]
                );

                // Attach to Grade 10 if exists
                if ($grade10 && !$subject->gradeLevels()->where('grade_level_id', $grade10->id)->exists()) {
                    $subject->gradeLevels()->attach($grade10->id, ['hours_per_week' => 2]);
                }
            }
        });
    }
}
