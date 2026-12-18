<?php

namespace App\Http\Controllers;

use App\Http\Requests\BulkStudentAttendanceRequest;
use App\Http\Requests\MarkAllStudentsPresentRequest;
use App\Http\Requests\ScanStudentQrAttendanceRequest;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Services\StudentAttendanceService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentAttendanceController extends Controller
{
    public function __construct(
        protected StudentAttendanceService $attendanceService
    ) {}

    /**
     * Display the student attendance sheet for classes or subject sessions.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isRestricted = $user?->isRestrictedTeacher();
        $employee = $isRestricted ? $user->employee : null;

        $classQuery = SchoolClass::with(['gradeLevel', 'homeroomTeacher'])->orderBy('name');
        $subjectQuery = Subject::where('is_active', true)->orderBy('name');

        if ($isRestricted && $employee) {
            $allowedClassIds = $employee->getAuthorizedClassIds();
            $allowedSubjectIds = $employee->getAuthorizedSubjectIds();

            $classQuery->whereIn('id', $allowedClassIds);
            $subjectQuery->whereIn('id', $allowedSubjectIds);
        }

        $classes = $classQuery->get();
        $subjects = $subjectQuery->get(['id', 'code', 'name', 'type']);

        $selectedClassId = (int) $request->query('class_id', 0);
        if ($classes->isNotEmpty() && (!$selectedClassId || !$classes->contains('id', $selectedClassId))) {
            $selectedClassId = $classes->first()->id;
        }

        $date = $request->query('date', Carbon::today()->toDateString());
        $attendanceType = $request->query('attendance_type', 'harian'); // 'harian' or 'mapel'

        $selectedSubjectId = $request->query('subject_id')
            ? (int) $request->query('subject_id')
            : null;

        if ($attendanceType === 'mapel' && $subjects->isNotEmpty()) {
            if (!$selectedSubjectId || !$subjects->contains('id', $selectedSubjectId)) {
                $selectedSubjectId = $subjects->first()->id;
            }
        }

        $sheetData = null;
        if ($selectedClassId > 0) {
            $sheetData = $this->attendanceService->getClassAttendanceSheet(
                $selectedClassId,
                $date,
                $attendanceType,
                $selectedSubjectId
            );
        }

        return Inertia::render('StudentAttendance/Index', [
            'classes' => $classes,
            'subjects' => $subjects,
            'selectedClassId' => $selectedClassId,
            'selectedSubjectId' => $selectedSubjectId,
            'attendanceType' => $attendanceType,
            'date' => $date,
            'sheetData' => $sheetData,
        ]);
    }

    /**
     * Store or update bulk attendance for a class sheet.
     */
    public function bulkStore(BulkStudentAttendanceRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();
        $classId = (int) $validated['school_class_id'];
        $attendanceType = $validated['attendance_type'];
        $subjectId = !empty($validated['subject_id']) ? (int) $validated['subject_id'] : null;

        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$employee->canManageAttendanceFor($classId, $attendanceType, $subjectId)) {
                abort(403, 'Anda tidak memiliki hak akses untuk mengisi presensi pada rombel/mata pelajaran ini.');
            }
        }

        $count = $this->attendanceService->recordBulkAttendance(
            $classId,
            $validated['date'],
            $attendanceType,
            $subjectId,
            $validated['session_name'] ?? null,
            $validated['attendances'],
            $user?->id
        );

        return redirect()->back()->with('success', "Presensi {$count} siswa berhasil disimpan.");
    }

    /**
     * Mark all active students in the class as present.
     */
    public function markAllPresent(MarkAllStudentsPresentRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $classId = (int) $validated['school_class_id'];
        $attendanceType = $validated['attendance_type'];
        $subjectId = !empty($validated['subject_id']) ? (int) $validated['subject_id'] : null;

        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            if (!$employee || !$employee->canManageAttendanceFor($classId, $attendanceType, $subjectId)) {
                abort(403, 'Anda tidak memiliki hak akses untuk mengisi presensi pada rombel/mata pelajaran ini.');
            }
        }

        $count = $this->attendanceService->quickMarkAllClassPresent(
            $classId,
            $request->input('date'),
            $attendanceType,
            $subjectId,
            $user?->id
        );

        return redirect()->back()->with('success', "{$count} siswa yang belum presensi berhasil ditandai hadir.");
    }

    /**
     * Scan QR / Barcode Kartu Pelajar untuk presensi cepat (Harian & Sesi Mapel).
     */
    public function scanQr(ScanStudentQrAttendanceRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $classId = !empty($validated['school_class_id']) ? (int) $validated['school_class_id'] : null;
        $attendanceType = $validated['attendance_type'];
        $subjectId = !empty($validated['subject_id']) ? (int) $validated['subject_id'] : null;

        if ($attendanceType === 'mapel' && !$subjectId) {
            return response()->json([
                'success' => false,
                'already_recorded' => false,
                'message' => 'Pilih mata pelajaran terlebih dahulu sebelum memindai kartu pada mode Sesi Mapel.',
            ], 422);
        }

        if ($user?->isRestrictedTeacher() && $classId) {
            $employee = $user->employee;
            if (!$employee || !$employee->canManageAttendanceFor($classId, $attendanceType, $subjectId)) {
                return response()->json([
                    'success' => false,
                    'already_recorded' => false,
                    'message' => 'Anda tidak memiliki hak akses untuk mengisi presensi pada rombel/mata pelajaran ini.',
                ], 403);
            }
        }

        $allowedClassIds = null;
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            $allowedClassIds = $employee
                ? array_values(array_filter(
                    $employee->getAuthorizedClassIds(),
                    fn ($cid) => $employee->canManageAttendanceFor((int) $cid, $attendanceType, $subjectId)
                ))
                : [];
        }

        $result = $this->attendanceService->scanQrAttendance(
            rawCode: $validated['qr_code'],
            date: $validated['date'],
            attendanceType: $attendanceType,
            selectedClassId: $classId,
            subjectId: $subjectId,
            checkInTime: $validated['check_in'] ?? null,
            recordedById: $user?->id,
            allowedClassIds: $allowedClassIds
        );

        $statusCode = ($result['forbidden'] ?? false) ? 403 : ($result['success'] ? 200 : 422);

        return response()->json($result, $statusCode);
    }
}
