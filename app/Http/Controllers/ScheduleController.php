<?php

namespace App\Http\Controllers;

use App\Http\Requests\AssignHomeroomRequest;
use App\Http\Requests\AssignTeacherHomeroomsRequest;
use App\Http\Requests\AssignTeacherSubjectsRequest;
use App\Http\Requests\StoreScheduleRequest;
use App\Http\Requests\UpdateJpSettingsRequest;
use App\Http\Requests\UpdateScheduleRequest;
use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\Room;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Services\ScheduleService;
use App\Services\SettingService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    public function __construct(
        protected ScheduleService $scheduleService
    ) {}

    /**
     * Menampilkan halaman manajemen jadwal & penugasan mengajar guru.
     */
    public function index(Request $request): Response
    {
        $academicYearId = $request->query('academic_year_id');
        $branchId = $request->query('branch_id');

        $activeAcademicYear = $academicYearId
            ? AcademicYear::find($academicYearId)
            : (AcademicYear::where('is_active', true)->first() ?? AcademicYear::latest('id')->first());

        // Muat jadwal aktif pada tahun ajaran terkait dan filter cabang (jika dipilih)
        $schedules = $this->scheduleService->getSchedules([
            'academic_year_id' => $activeAcademicYear?->id,
            'branch_id' => $branchId,
        ]);
        $workloadSummary = $this->scheduleService->getTeacherWorkloadSummary();
        $roomOccupancy = $this->scheduleService->getRoomOccupancySummary($activeAcademicYear?->id);

        $teachers = Employee::where('is_active', true)
            ->whereIn('type', ['guru', 'kepala_sekolah', 'konselor_bk'])
            ->with(['subjects', 'homeroomClass', 'homeroomClasses.gradeLevel', 'branches'])
            ->orderBy('name')
            ->get();

        $classesQuery = SchoolClass::with([
            'branch',
            'gradeLevel',
            'homeroomTeacher',
            'academicYear',
            'classSubjects' => fn ($q) => $q->where('is_active', true),
        ])
            ->orderBy('name');
        if (!empty($branchId)) {
            $classesQuery->where('school_branch_id', $branchId);
        }
        $classes = $classesQuery->get();

        $subjects = Subject::where('is_active', true)->orderBy('name')->get();
        $academicYears = AcademicYear::orderBy('name', 'desc')->get();
        $branches = app(\App\Services\SchoolBranchService::class)->getAllBranches();

        $roomsQuery = Room::where('is_active', true)->with('branch')->orderBy('type')->orderBy('name');
        if (!empty($branchId)) {
            $roomsQuery->where('school_branch_id', $branchId);
        }
        $rooms = $roomsQuery->get();

        $currentMonday = Carbon::now()->startOfWeek(Carbon::MONDAY);
        $weekLabels = ['Minggu Ini', 'Minggu Depan', '+2 Minggu', '+3 Minggu'];
        $weekOptions = [];
        for ($i = 0; $i < 4; $i++) {
            $weekStart = $currentMonday->copy()->addWeeks($i);
            $weekEnd = $weekStart->copy()->addDays(5);
            $weekOptions[] = [
                'week_start_date' => $weekStart->toDateString(),
                'label' => $weekLabels[$i],
                'range_label' => $weekStart->copy()->locale('id')->translatedFormat('d M')
                    . ' - '
                    . $weekEnd->copy()->locale('id')->translatedFormat('d M Y'),
            ];
        }

        $subjectTopics = SubjectTopic::where('is_active', true)
            ->orderBy('order')
            ->orderBy('id')
            ->get(['id', 'subject_id', 'grade_level_id', 'name', 'code', 'description', 'order']);

        return Inertia::render('Schedule/Index', [
            'schedules' => $schedules,
            'workloadSummary' => $workloadSummary,
            'teachers' => $teachers,
            'classes' => $classes,
            'subjects' => $subjects,
            'subjectTopics' => $subjectTopics,
            'weekOptions' => $weekOptions,
            'academicYears' => $academicYears,
            'activeAcademicYear' => $activeAcademicYear,
            'branches' => $branches,
            'rooms' => $rooms,
            'roomOccupancy' => $roomOccupancy,
            'jpSettings' => app(SettingService::class)->getScheduleJpSettings(),
            'filters' => [
                'school_class_id' => $request->query('school_class_id'),
                'employee_id' => $request->query('employee_id'),
                'room_id' => $request->query('room_id'),
                'day_of_week' => $request->query('day_of_week', 'semua'),
                'branch_id' => $branchId ?? '',
                'academic_year_id' => $activeAcademicYear?->id,
            ],
        ]);
    }

    /**
     * Menyimpan jadwal mengajar baru.
     */
    public function store(StoreScheduleRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        if (!empty($validated['time_slots'])) {
            \Illuminate\Support\Facades\DB::transaction(function () use ($validated) {
                foreach ($validated['time_slots'] as $slot) {
                    $payload = $validated;
                    $payload['start_time'] = $slot['start_time'];
                    $payload['end_time'] = $slot['end_time'];
                    unset($payload['time_slots']);
                    $this->scheduleService->createSchedule($payload);
                }
            });
        } else {
            $this->scheduleService->createSchedule($validated);
        }

        return redirect()->back()->with('success', 'Jadwal pelajaran berhasil ditambahkan.');
    }

    /**
     * Memperbarui jadwal mengajar.
     */
    public function update(UpdateScheduleRequest $request, Schedule $schedule): RedirectResponse
    {
        $validated = $request->validated();

        if (!empty($validated['time_slots'])) {
            \Illuminate\Support\Facades\DB::transaction(function () use ($schedule, $validated) {
                $slots = $validated['time_slots'];
                $firstSlot = array_shift($slots);

                $basePayload = $validated;
                unset($basePayload['time_slots']);

                $firstPayload = $basePayload;
                $firstPayload['start_time'] = $firstSlot['start_time'];
                $firstPayload['end_time'] = $firstSlot['end_time'];
                $updated = $this->scheduleService->updateSchedule($schedule->id, $firstPayload);

                foreach ($slots as $slot) {
                    $this->scheduleService->createSchedule([
                        'academic_year_id' => $updated->academic_year_id,
                        'school_class_id' => $updated->school_class_id,
                        'subject_id' => $updated->subject_id,
                        'employee_id' => $updated->employee_id,
                        'day_of_week' => $updated->day_of_week,
                        'start_time' => $slot['start_time'],
                        'end_time' => $slot['end_time'],
                        'room_id' => $updated->room_id,
                        'room' => $updated->room,
                        'topic' => $updated->topic,
                        'notes' => $updated->notes,
                        'is_active' => $updated->is_active,
                    ]);
                }
            });
        } else {
            $this->scheduleService->updateSchedule($schedule->id, $validated);
        }

        return redirect()->back()->with('success', 'Jadwal pelajaran berhasil diperbarui.');
    }

    /**
     * Menghapus jadwal mengajar.
     */
    public function destroy(Schedule $schedule): RedirectResponse
    {
        $this->scheduleService->deleteSchedule($schedule->id);

        return redirect()->back()->with('success', 'Jadwal pelajaran berhasil dihapus.');
    }

    /**
     * Menetapkan atau membatalkan penugasan wali kelas pada rombel.
     */
    public function assignHomeroom(AssignHomeroomRequest $request, SchoolClass $schoolClass): RedirectResponse
    {
        $validated = $request->validated();

        $this->scheduleService->assignHomeroomTeacher($schoolClass->id, $validated['employee_id'] ?? null);

        return redirect()->back()->with('success', 'Penugasan wali kelas berhasil diperbarui.');
    }

    /**
     * Menetapkan banyak rombel binaan wali kelas sekaligus untuk seorang guru.
     */
    public function assignTeacherHomerooms(AssignTeacherHomeroomsRequest $request, Employee $employee): RedirectResponse
    {
        $validated = $request->validated();

        $this->scheduleService->assignTeacherHomeroomClasses($employee->id, $validated['school_class_ids'] ?? []);

        return redirect()->back()->with('success', 'Penugasan wali kelas guru berhasil diperbarui.');
    }

    /**
     * Menetapkan mata pelajaran yang diampu oleh seorang guru.
     */
    public function assignSubjects(AssignTeacherSubjectsRequest $request, Employee $employee): RedirectResponse
    {
        $validated = $request->validated();

        $this->scheduleService->assignTeacherSubjects($employee->id, $validated['subject_ids']);

        return redirect()->back()->with('success', 'Mata pelajaran binaan guru berhasil diperbarui.');
    }

    /**
     * Memperbarui pengaturan durasi JP & pola slot jadwal sekolah.
     */
    public function updateJpSettings(UpdateJpSettingsRequest $request, SettingService $settingService): RedirectResponse
    {
        $settingService->updateMany($request->validated());

        return redirect()->back()->with('success', 'Pengaturan JP dan pola slot jadwal berhasil diperbarui.');
    }
}
