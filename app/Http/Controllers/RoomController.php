<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRoomRequest;
use App\Http\Requests\UpdateRoomRequest;
use App\Models\AcademicYear;
use App\Models\Room;
use App\Services\ScheduleService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RoomController extends Controller
{
    public function __construct(
        protected ScheduleService $scheduleService
    ) {}

    /**
     * Menampilkan daftar ruangan, fasilitas sekolah, dan status pemakaiannya.
     */
    public function index(Request $request): Response
    {
        $search = $request->query('search');
        $type = $request->query('type');
        $branchId = $request->query('branch_id');
        $academicYearId = $request->query('academic_year_id');

        $activeAcademicYear = $academicYearId
            ? AcademicYear::find($academicYearId)
            : (AcademicYear::where('is_active', true)->first() ?? AcademicYear::latest('id')->first());

        $query = Room::query();

        if (!empty($branchId)) {
            $query->where('school_branch_id', $branchId);
        }

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('building', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if (!empty($type) && $type !== 'semua') {
            $query->where('type', $type);
        }

        $dayOrderSql = "CASE day_of_week WHEN 'Senin' THEN 1 WHEN 'Selasa' THEN 2 WHEN 'Rabu' THEN 3 WHEN 'Kamis' THEN 4 WHEN 'Jumat' THEN 5 WHEN 'Sabtu' THEN 6 ELSE 7 END";

        $rooms = $query->with(['branch', 'schedules' => function ($q) use ($activeAcademicYear, $dayOrderSql) {
            $q->where('is_active', true)
                ->when($activeAcademicYear, fn($sq) => $sq->where('academic_year_id', $activeAcademicYear->id))
                ->with(['schoolClass.gradeLevel', 'subject', 'employee'])
                ->orderByRaw($dayOrderSql)
                ->orderBy('start_time');
        }])
        ->orderBy('type')
        ->orderBy('name')
        ->get();

        $dayMap = [
            1 => 'Senin',
            2 => 'Selasa',
            3 => 'Rabu',
            4 => 'Kamis',
            5 => 'Jumat',
            6 => 'Sabtu',
            7 => 'Minggu',
        ];
        $currentDayName = $dayMap[Carbon::now()->dayOfWeekIso] ?? 'Senin';
        $currentTime = Carbon::now()->format('H:i');

        // Transform rooms with detailed metrics & live occupancy
        $transformedRooms = $rooms->map(function ($room) use ($currentDayName, $currentTime) {
            $schedules = $room->schedules;

            $totalMinutes = 0;
            foreach ($schedules as $s) {
                try {
                    $start = Carbon::parse($s->start_time);
                    $end = Carbon::parse($s->end_time);
                    $totalMinutes += $end->diffInMinutes($start);
                } catch (\Exception $e) {
                    $totalMinutes += 90;
                }
            }
            $totalJp = round($totalMinutes / 45);

            $currentSchedule = $schedules->first(function ($s) use ($currentDayName, $currentTime) {
                return $s->day_of_week === $currentDayName
                    && $s->start_time <= $currentTime
                    && $s->end_time >= $currentTime;
            });

            $nextSchedule = $schedules->first(function ($s) use ($currentDayName, $currentTime) {
                return $s->day_of_week === $currentDayName && $s->start_time > $currentTime;
            });

            return [
                'id' => $room->id,
                'school_branch_id' => $room->school_branch_id,
                'branch' => $room->branch,
                'name' => $room->name,
                'code' => $room->code,
                'type' => $room->type,
                'type_label' => $room->type_label,
                'building' => $room->building,
                'capacity' => $room->capacity,
                'facilities' => $room->facilities ?? [],
                'description' => $room->description,
                'is_active' => (bool) $room->is_active,
                'total_sessions' => $schedules->count(),
                'total_jp' => $totalJp,
                'is_occupied_now' => $currentSchedule !== null,
                'current_occupancy' => $currentSchedule ? [
                    'class_name' => $currentSchedule->schoolClass?->name,
                    'subject_name' => $currentSchedule->subject?->name,
                    'teacher_name' => $currentSchedule->employee?->name,
                    'time_slot' => "{$currentSchedule->start_time} - {$currentSchedule->end_time}",
                    'topic' => $currentSchedule->topic,
                ] : null,
                'next_schedule' => $nextSchedule ? [
                    'class_name' => $nextSchedule->schoolClass?->name,
                    'subject_name' => $nextSchedule->subject?->name,
                    'teacher_name' => $nextSchedule->employee?->name,
                    'start_time' => $nextSchedule->start_time,
                ] : null,
                'schedules' => $schedules->values(),
            ];
        });

        // Global statistics for metrics header via single SQL aggregate query
        $roomStats = Room::selectRaw("
            COUNT(*) as total_rooms,
            COALESCE(SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END), 0) as active_rooms,
            COALESCE(SUM(CASE WHEN type = 'kelas_teori' THEN 1 ELSE 0 END), 0) as total_classrooms,
            COALESCE(SUM(CASE WHEN type = 'laboratorium' THEN 1 ELSE 0 END), 0) as total_labs,
            COALESCE(SUM(CASE WHEN type NOT IN ('kelas_teori', 'laboratorium') THEN 1 ELSE 0 END), 0) as total_specialized
        ")->first();

        $occupiedNowCount = $transformedRooms->where('is_occupied_now', true)->count();
        $totalRooms = (int) ($roomStats->total_rooms ?? 0);
        $activeRooms = (int) ($roomStats->active_rooms ?? 0);
        $totalClassrooms = (int) ($roomStats->total_classrooms ?? 0);
        $totalLabs = (int) ($roomStats->total_labs ?? 0);
        $totalSpecialized = (int) ($roomStats->total_specialized ?? 0);

        $academicYears = AcademicYear::orderBy('name', 'desc')->get();
        $branches = app(\App\Services\SchoolBranchService::class)->getAllBranches();

        return Inertia::render('Room/Index', [
            'rooms' => $transformedRooms->values(),
            'academicYears' => $academicYears,
            'activeAcademicYear' => $activeAcademicYear,
            'branches' => $branches,
            'metrics' => [
                'total_rooms' => $totalRooms,
                'occupied_now' => $occupiedNowCount,
                'available_now' => $activeRooms - $occupiedNowCount,
                'total_classrooms' => $totalClassrooms,
                'total_labs' => $totalLabs,
                'total_specialized' => $totalSpecialized,
                'current_day' => $currentDayName,
                'current_time' => $currentTime,
            ],
            'filters' => [
                'search' => $search ?? '',
                'type' => $type ?? 'semua',
                'branch_id' => $branchId ?? '',
                'academic_year_id' => $activeAcademicYear?->id,
            ],
        ]);
    }

    /**
     * Menyimpan ruangan baru.
     */
    public function store(StoreRoomRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        if (is_string($validated['facilities'] ?? null)) {
            $validated['facilities'] = array_values(array_filter(array_map('trim', explode(',', $validated['facilities']))));
        }

        $branchId = $validated['school_branch_id'] ?? \App\Models\SchoolBranch::where('type', 'pusat')->value('id');

        Room::create([
            'school_branch_id' => $branchId,
            'name' => $validated['name'],
            'code' => strtoupper(trim($validated['code'])),
            'type' => $validated['type'],
            'building' => $validated['building'] ?? 'Gedung Utama',
            'capacity' => $validated['capacity'],
            'facilities' => $validated['facilities'] ?? [],
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return redirect()->back()->with('success', "Ruangan '{$validated['name']}' berhasil ditambahkan ke inventaris.");
    }

    /**
     * Memperbarui informasi ruangan.
     */
    public function update(UpdateRoomRequest $request, Room $room): RedirectResponse
    {
        $validated = $request->validated();

        if (is_string($validated['facilities'] ?? null)) {
            $validated['facilities'] = array_values(array_filter(array_map('trim', explode(',', $validated['facilities']))));
        }

        $room->update([
            'school_branch_id' => $validated['school_branch_id'] ?? $room->school_branch_id,
            'name' => $validated['name'],
            'code' => strtoupper(trim($validated['code'])),
            'type' => $validated['type'],
            'building' => $validated['building'] ?? $room->building,
            'capacity' => $validated['capacity'],
            'facilities' => $validated['facilities'] ?? [],
            'description' => $validated['description'] ?? $room->description,
            'is_active' => $validated['is_active'] ?? $room->is_active,
        ]);

        return redirect()->back()->with('success', "Data ruangan '{$room->name}' berhasil diperbarui.");
    }

    /**
     * Menghapus ruangan.
     */
    public function destroy(Room $room): RedirectResponse
    {
        $scheduleCount = $room->schedules()->count();
        if ($scheduleCount > 0) {
            return redirect()->back()->with('error', "Ruangan '{$room->name}' tidak dapat dihapus karena masih digunakan dalam {$scheduleCount} jadwal KBM aktif. Silakan ubah jadwal terkait terlebih dahulu.");
        }

        $roomName = $room->name;
        $room->delete();

        return redirect()->back()->with('success', "Ruangan '{$roomName}' berhasil dihapus dari sistem.");
    }
}
