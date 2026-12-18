<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Semester;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AcademicStructureSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::transaction(function () {
            // 1. Grade Levels (1 to 12)
            $grades = [
                ['level_number' => 1, 'name' => 'Kelas 1 (SD)'],
                ['level_number' => 2, 'name' => 'Kelas 2 (SD)'],
                ['level_number' => 3, 'name' => 'Kelas 3 (SD)'],
                ['level_number' => 4, 'name' => 'Kelas 4 (SD)'],
                ['level_number' => 5, 'name' => 'Kelas 5 (SD)'],
                ['level_number' => 6, 'name' => 'Kelas 6 (SD)'],
                ['level_number' => 7, 'name' => 'Kelas 7 (SMP)'],
                ['level_number' => 8, 'name' => 'Kelas 8 (SMP)'],
                ['level_number' => 9, 'name' => 'Kelas 9 (SMP)'],
                ['level_number' => 10, 'name' => 'Kelas 10 (SMA/SMK)'],
                ['level_number' => 11, 'name' => 'Kelas 11 (SMA/SMK)'],
                ['level_number' => 12, 'name' => 'Kelas 12 (SMA/SMK)'],
            ];

            foreach ($grades as $grade) {
                GradeLevel::firstOrCreate(
                    ['level_number' => $grade['level_number']],
                    ['name' => $grade['name']]
                );
            }

            // 2. Active Academic Year (2025/2026)
            $academicYear = AcademicYear::firstOrCreate(
                ['name' => '2025/2026'],
                [
                    'start_date' => '2025-07-14',
                    'end_date' => '2026-06-25',
                    'is_active' => true,
                ]
            );

            // 3. Semesters
            Semester::firstOrCreate(
                [
                    'academic_year_id' => $academicYear->id,
                    'semester_number' => 1,
                ],
                [
                    'name' => 'Semester Ganjil',
                    'is_active' => true,
                    'start_date' => '2025-07-14',
                    'end_date' => '2025-12-20',
                ]
            );

            Semester::firstOrCreate(
                [
                    'academic_year_id' => $academicYear->id,
                    'semester_number' => 2,
                ],
                [
                    'name' => 'Semester Genap',
                    'is_active' => false,
                    'start_date' => '2026-01-05',
                    'end_date' => '2026-06-25',
                ]
            );

            // 4. Initial Sample Classes
            $grade10 = GradeLevel::where('level_number', 10)->first();
            $grade11 = GradeLevel::where('level_number', 11)->first();

            if ($grade10) {
                SchoolClass::firstOrCreate(
                    [
                        'academic_year_id' => $academicYear->id,
                        'name' => '10-IPA-1',
                    ],
                    [
                        'grade_level_id' => $grade10->id,
                        'capacity' => 32,
                    ]
                );

                SchoolClass::firstOrCreate(
                    [
                        'academic_year_id' => $academicYear->id,
                        'name' => '10-IPS-1',
                    ],
                    [
                        'grade_level_id' => $grade10->id,
                        'capacity' => 32,
                    ]
                );

                SchoolClass::firstOrCreate(
                    [
                        'academic_year_id' => $academicYear->id,
                        'name' => 'Homeschooling Mandiri X',
                    ],
                    [
                        'grade_level_id' => $grade10->id,
                        'capacity' => 20,
                    ]
                );
            }

            if ($grade11) {
                SchoolClass::firstOrCreate(
                    [
                        'academic_year_id' => $academicYear->id,
                        'name' => '11-IPA-1',
                    ],
                    [
                        'grade_level_id' => $grade11->id,
                        'capacity' => 32,
                    ]
                );
            }
        });
    }
}
