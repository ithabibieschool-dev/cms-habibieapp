<?php

namespace Database\Seeders;

use App\Models\Employee;
use App\Models\EmployeeAttendance;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class EmployeeAttendanceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $today = Carbon::today()->toDateString();
        $employees = Employee::where('is_active', true)->get();

        if ($employees->isEmpty()) {
            return;
        }

        $sampleStatuses = [
            ['status' => 'hadir', 'check_in' => '06:50', 'check_out' => '15:15', 'notes' => 'Hadir tepat waktu'],
            ['status' => 'hadir', 'check_in' => '07:05', 'check_out' => null, 'notes' => null],
            ['status' => 'terlambat', 'check_in' => '07:35', 'check_out' => null, 'notes' => 'Kendala lalu lintas'],
            ['status' => 'izin', 'check_in' => null, 'check_out' => null, 'notes' => 'Menghadiri MGMP Kabupaten'],
            ['status' => 'sakit', 'check_in' => null, 'check_out' => null, 'notes' => 'Demam (surat dokter terlampir)'],
        ];

        foreach ($employees as $index => $employee) {
            $sample = $sampleStatuses[$index % count($sampleStatuses)];

            EmployeeAttendance::updateOrCreate(
                [
                    'employee_id' => $employee->id,
                    'date' => $today,
                ],
                [
                    'status' => $sample['status'],
                    'check_in' => $sample['check_in'],
                    'check_out' => $sample['check_out'],
                    'notes' => $sample['notes'],
                ]
            );
        }
    }
}
