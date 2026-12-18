<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class StudentAttendanceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $today = Carbon::today()->toDateString();
        $activeYear = AcademicYear::where('is_active', true)->first();

        if (!$activeYear) {
            return;
        }

        $classes = SchoolClass::with('students')->get();

        $statuses = [
            ['status' => 'hadir', 'check_in' => '06:55', 'notes' => null],
            ['status' => 'hadir', 'check_in' => '07:05', 'notes' => null],
            ['status' => 'terlambat', 'check_in' => '07:25', 'notes' => 'Macet di jalan'],
            ['status' => 'izin', 'check_in' => null, 'notes' => 'Acara keluarga'],
            ['status' => 'sakit', 'check_in' => null, 'notes' => 'Surat dokter terlampir'],
        ];

        foreach ($classes as $class) {
            $students = $class->students;

            foreach ($students as $index => $student) {
                $stat = $statuses[$index % count($statuses)];

                StudentAttendance::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'school_class_id' => $class->id,
                        'date' => $today,
                        'attendance_type' => 'harian',
                        'subject_id' => null,
                    ],
                    [
                        'academic_year_id' => $activeYear->id,
                        'session_name' => 'Harian',
                        'status' => $stat['status'],
                        'check_in' => $stat['check_in'],
                        'notes' => $stat['notes'],
                    ]
                );
            }
        }
    }
}
