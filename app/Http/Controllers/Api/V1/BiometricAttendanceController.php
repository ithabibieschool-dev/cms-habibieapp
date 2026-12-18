<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\BiometricAttendanceIngestRequest;
use App\Models\AcademicYear;
use App\Models\BiometricAttendanceLog;
use App\Models\Employee;
use App\Models\EmployeeAttendance;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Services\SettingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BiometricAttendanceController extends Controller
{
    public function ingest(BiometricAttendanceIngestRequest $request, SettingService $settingService): JsonResponse
    {
        $configuredKey = (string) $settingService->get('biometric_device_key', '');
        $providedKey = (string) $request->header('X-Device-Key', '');

        if (!$request->user('sanctum') && ($configuredKey === '' || !hash_equals($configuredKey, $providedKey))) {
            return response()->json(['message' => 'Unauthorized biometric device or token.'], 401);
        }

        $validated = $request->validated();

        $scannedAt = !empty($validated['scanned_at']) ? now()->parse($validated['scanned_at']) : now();
        $date = $scannedAt->toDateString();
        $time = $scannedAt->format('H:i');

        $student = Student::where('nis', $validated['identifier'])
            ->orWhere('nisn', $validated['identifier'])
            ->first();

        if ($student) {
            $academicYearId = AcademicYear::where('is_active', true)->value('id')
                ?? AcademicYear::latest('id')->value('id');

            $log = DB::transaction(function () use ($student, $academicYearId, $date, $time, $validated, $scannedAt, $request) {
                StudentAttendance::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'date' => $date,
                        'attendance_type' => 'harian',
                    ],
                    [
                        'academic_year_id' => $academicYearId,
                        'school_class_id' => $student->current_class_id,
                        'status' => 'hadir',
                        'check_in' => $time,
                        'notes' => "Auto-sync {$validated['scan_type']} ({$validated['device_id']})",
                    ]
                );

                return $this->createAttendanceLog($validated, 'student', $student->id, $scannedAt, 'matched', $request->all());
            });

            return response()->json(['status' => 'matched', 'person_type' => 'student', 'name' => $student->name, 'log_id' => $log->id]);
        }

        $employee = Employee::where('nip', $validated['identifier'])
            ->orWhere('nuptk', $validated['identifier'])
            ->first();

        if ($employee) {
            $log = DB::transaction(function () use ($employee, $date, $time, $validated, $scannedAt, $request) {
                EmployeeAttendance::updateOrCreate(
                    ['employee_id' => $employee->id, 'date' => $date],
                    [
                        'status' => 'hadir',
                        'check_in' => $time,
                        'notes' => "Auto-sync {$validated['scan_type']} ({$validated['device_id']})",
                    ]
                );

                return $this->createAttendanceLog($validated, 'employee', $employee->id, $scannedAt, 'matched', $request->all());
            });

            return response()->json(['status' => 'matched', 'person_type' => 'employee', 'name' => $employee->name, 'log_id' => $log->id]);
        }

        $this->createAttendanceLog($validated, null, null, $scannedAt, 'unmatched', $request->all());

        return response()->json(['status' => 'unmatched', 'message' => 'Identifier tidak ditemukan.'], 404);
    }

    /**
     * Rekam log sinkronisasi perangkat biometrik.
     *
     * @param  array<string, mixed>  $validated
     * @param  array<string, mixed>  $rawPayload
     */
    protected function createAttendanceLog(
        array $validated,
        ?string $personType,
        ?int $personId,
        mixed $scannedAt,
        string $status,
        array $rawPayload
    ): BiometricAttendanceLog {
        return BiometricAttendanceLog::create([
            'device_id' => $validated['device_id'],
            'scan_type' => $validated['scan_type'],
            'identifier' => $validated['identifier'],
            'person_type' => $personType,
            'person_id' => $personId,
            'scanned_at' => $scannedAt,
            'status' => $status,
            'raw_payload' => $rawPayload,
        ]);
    }
}
