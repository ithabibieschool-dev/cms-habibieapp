<?php

namespace App\Http\Controllers;

use App\Http\Requests\MarkAllEmployeesPresentRequest;
use App\Http\Requests\StoreEmployeeAttendanceRequest;
use App\Services\EmployeeAttendanceService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeAttendanceController extends Controller
{
    public function __construct(
        protected EmployeeAttendanceService $attendanceService
    ) {}

    /**
     * Display a listing of daily employee attendances.
     */
    public function index(Request $request): Response
    {
        $date = $request->query('date', Carbon::today()->toDateString());
        $type = $request->query('type'); // null, 'guru', 'staf'
        $search = $request->query('search');

        $result = $this->attendanceService->getDailyAttendance($date, $type, $search);

        return Inertia::render('EmployeeAttendance/Index', [
            'date' => $date,
            'items' => $result['items'],
            'stats' => $result['stats'],
            'filters' => [
                'type' => $type ?? '',
                'search' => $search ?? '',
            ],
        ]);
    }

    /**
     * Store or update an employee attendance record.
     */
    public function store(StoreEmployeeAttendanceRequest $request): RedirectResponse
    {
        $this->attendanceService->recordAttendance($request->validated());

        return redirect()->back()->with('success', 'Data presensi pegawai berhasil disimpan.');
    }

    /**
     * Mark all active employees as present for the given date.
     */
    public function markAllPresent(MarkAllEmployeesPresentRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $date = $validated['date'];
        $checkIn = $validated['check_in'] ?? '07:00';

        $count = $this->attendanceService->markAllPresent($date, $checkIn);

        return redirect()->back()->with('success', "{$count} pegawai berhasil ditandai hadir.");
    }
}
