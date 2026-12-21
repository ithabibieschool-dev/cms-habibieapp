<?php

namespace App\Http\Controllers;

use App\Models\Assignment;
use App\Models\EvaluationCriterion;
use App\Models\LearningMaterial;
use App\Models\Schedule;
use App\Models\ScheduleWeeklyTopic;
use App\Models\SubjectTopic;
use App\Models\TeachingJournal;
use App\Services\StudentAttendanceService;
use App\Services\TeachingJournalService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TeachingSessionController extends Controller
{
    /**
     * Halaman Ruang Mengajar ("Buka Kelas") untuk guru mengelola kelas sesuai jadwal:
     * topik mingguan, absensi siswa sesi ini, jurnal mengajar, serta materi/tugas & riwayat pertemuan.
     */
    public function show(Request $request, Schedule $schedule, StudentAttendanceService $attendanceService): Response
    {
        $this->authorizeScheduleAccess($request, $schedule);
        $sessionDate = $this->resolveSessionDate($request);

        $weekStart = Carbon::parse($sessionDate)->startOfWeek(Carbon::MONDAY)->toDateString();

        $schedule->load(['schoolClass.gradeLevel', 'schoolClass.branch', 'subject', 'employee', 'roomDetail']);

        $weeklyTopic = ScheduleWeeklyTopic::where('teaching_schedule_id', $schedule->id)
            ->whereDate('week_start_date', $weekStart)
            ->first();

        $gradeLevelId = $schedule->schoolClass?->grade_level_id;
        $subjectTopics = SubjectTopic::where('subject_id', $schedule->subject_id)
            ->where('is_active', true)
            ->when($gradeLevelId, function ($q) use ($gradeLevelId) {
                $q->where(function ($sub) use ($gradeLevelId) {
                    $sub->where('grade_level_id', $gradeLevelId)->orWhereNull('grade_level_id');
                });
            })
            ->orderByRaw('CASE WHEN grade_level_id IS NULL THEN 1 ELSE 0 END')
            ->orderBy('order')
            ->orderBy('id')
            ->get(['id', 'subject_id', 'grade_level_id', 'name', 'code', 'description', 'order']);

        $sheetData = $attendanceService->getClassAttendanceSheet(
            (int) $schedule->school_class_id,
            $sessionDate,
            'mapel',
            (int) $schedule->subject_id
        );

        $todayJournal = TeachingJournal::where('school_class_id', $schedule->school_class_id)
            ->where('subject_id', $schedule->subject_id)
            ->whereDate('journal_date', $sessionDate)
            ->where(function ($q) use ($schedule) {
                $q->where('teaching_schedule_id', $schedule->id)
                    ->orWhere(function ($sub) use ($schedule) {
                        $sub->whereNull('teaching_schedule_id')
                            ->where('employee_id', $schedule->employee_id);
                    });
            })
            ->with([
                'evaluations.student:id,name,nis',
                'evaluations.criteriaScores.criterion:id,name,code,weight',
            ])
            ->latest('id')
            ->first();

        $evaluationCriteria = EvaluationCriterion::where('is_active', true)
            ->orderBy('order')
            ->orderBy('id')
            ->get(['id', 'name', 'code', 'description', 'weight', 'order']);

        $recentJournals = TeachingJournal::where('school_class_id', $schedule->school_class_id)
            ->where('subject_id', $schedule->subject_id)
            ->with('employee:id,name')
            ->orderByDesc('journal_date')
            ->orderByDesc('id')
            ->limit(6)
            ->get();

        $materials = LearningMaterial::where('subject_id', $schedule->subject_id)
            ->where(function ($q) use ($schedule, $gradeLevelId) {
                $q->where('school_class_id', $schedule->school_class_id);
                if ($gradeLevelId) {
                    $q->orWhere(function ($sub) use ($gradeLevelId) {
                        $sub->whereNull('school_class_id')->where('grade_level_id', $gradeLevelId);
                    });
                }
            })
            ->orderByDesc('created_at')
            ->limit(10)
            ->get(['id', 'title', 'description', 'type', 'file_name', 'external_url', 'is_published', 'created_at']);

        $assignments = Assignment::where('subject_id', $schedule->subject_id)
            ->where(function ($q) use ($schedule, $gradeLevelId) {
                $q->where('school_class_id', $schedule->school_class_id);
                if ($gradeLevelId) {
                    $q->orWhere(function ($sub) use ($gradeLevelId) {
                        $sub->whereNull('school_class_id')->where('grade_level_id', $gradeLevelId);
                    });
                }
            })
            ->orderByDesc('created_at')
            ->limit(10)
            ->get(['id', 'title', 'due_date', 'max_score', 'status', 'submission_type', 'created_at']);

        $startCarbon = Carbon::parse(substr($schedule->start_time, 0, 5));
        $endCarbon = Carbon::parse(substr($schedule->end_time, 0, 5));
        $defaultDurationHours = max(0.5, round($startCarbon->diffInMinutes($endCarbon) / 60, 2));

        return Inertia::render('TeachingSession/Show', [
            'schedule' => $schedule,
            'sessionDate' => $sessionDate,
            'sessionDateFormatted' => Carbon::parse($sessionDate)->locale('id')->translatedFormat('l, d F Y'),
            'weekStart' => $weekStart,
            'weeklyTopic' => $weeklyTopic,
            'subjectTopics' => $subjectTopics,
            'sheetData' => $sheetData,
            'todayJournal' => $todayJournal,
            'evaluationCriteria' => $evaluationCriteria,
            'recentJournals' => $recentJournals,
            'materials' => $materials,
            'assignments' => $assignments,
            'defaultDurationHours' => $defaultDurationHours,
        ]);
    }

    /**
     * Halaman Jurnal Mengajar Lengkap (Mode Suara) khusus untuk satu jadwal mengajar ("Buka Kelas").
     */
    public function journal(Request $request, Schedule $schedule, TeachingJournalService $journalService): Response
    {
        $this->authorizeScheduleAccess($request, $schedule);
        $sessionDate = $this->resolveSessionDate($request);

        $user = $request->user();
        $isAdmin = $user && $user->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kurikulum', 'Kepala Jurusan']);
        $studentId = $request->query('student_id') ? (int) $request->query('student_id') : null;

        $pageData = $journalService->getScheduleJournalPageData($schedule, $sessionDate, $studentId, (bool) $isAdmin);

        return Inertia::render('TeachingJournal/Index', $pageData);
    }

    private function authorizeScheduleAccess(Request $request, Schedule $schedule): void
    {
        $user = $request->user();
        $isPrivileged = $user && (
            $user->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kurikulum', 'Kepala Jurusan'])
            || $user->canAny(['schedules.manage', 'staff.manage', 'academic.manage'])
        );

        if (!$isPrivileged) {
            $employeeId = $user?->employee?->id;
            if (!$employeeId || (int) $schedule->employee_id !== (int) $employeeId) {
                abort(403, 'Anda tidak memiliki akses untuk membuka kelas pada jadwal ini.');
            }
        }
    }

    private function resolveSessionDate(Request $request): string
    {
        $rawDate = $request->query('date');
        try {
            return $rawDate
                ? Carbon::createFromFormat('Y-m-d', (string) $rawDate)->toDateString()
                : Carbon::today()->toDateString();
        } catch (\Carbon\Exceptions\InvalidFormatException|\InvalidArgumentException) {
            return Carbon::today()->toDateString();
        }
    }
}
