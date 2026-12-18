<?php

namespace App\Http\Controllers;

use App\Http\Requests\RejectEmployeeLeaveRequest;
use App\Http\Requests\StoreEmployeeLeaveRequest;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Services\EmployeeLeaveService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeLeaveController extends Controller
{
    public function __construct(
        protected EmployeeLeaveService $leaveService
    ) {}

    /**
     * Display a listing of employee leaves with filters and statistics.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $canManage = $user->hasAnyRole(['Superadmin', 'Super Admin', 'Leader', 'Kepala Sekolah', 'Kepala TU', 'Admin']) ||
                     $user->hasAnyPermission(['staff.manage', 'staff.attendance', 'approvals.manage']);

        $currentEmployee = Employee::where('user_id', $user->id)->first();

        $filters = [
            'status' => $request->query('status', 'all'),
            'leave_type' => $request->query('leave_type', 'all'),
            'year' => $request->query('year', Carbon::today()->year),
            'search' => $request->query('search', ''),
            'employee_id' => $request->query('employee_id', ''),
        ];

        $data = $this->leaveService->getLeaveList($filters, $currentEmployee?->id, $canManage);

        // Daftar semua pegawai aktif untuk form permohonan & guru pengganti
        $activeEmployees = Employee::where('is_active', true)
            ->select('id', 'name', 'nip', 'type')
            ->orderBy('name')
            ->get();

        return Inertia::render('EmployeeLeave/Index', [
            'leaves' => $data['leaves'],
            'stats' => $data['stats'],
            'filters' => $filters,
            'canManage' => $canManage,
            'currentEmployee' => $currentEmployee ? [
                'id' => $currentEmployee->id,
                'name' => $currentEmployee->name,
                'nip' => $currentEmployee->nip,
                'type' => $currentEmployee->type,
            ] : null,
            'activeEmployees' => $activeEmployees,
            'leaveTypes' => EmployeeLeave::LEAVE_TYPES,
            'statuses' => EmployeeLeave::STATUSES,
        ]);
    }

    /**
     * Store a newly created employee leave request in storage.
     */
    public function store(StoreEmployeeLeaveRequest $request): RedirectResponse
    {
        $user = $request->user();
        $canManage = $user->hasAnyRole(['Superadmin', 'Super Admin', 'Leader', 'Kepala Sekolah', 'Kepala TU', 'Admin']) ||
                     $user->hasAnyPermission(['staff.manage', 'staff.attendance', 'approvals.manage']);

        $currentEmployee = Employee::where('user_id', $user->id)->first();

        if (!$canManage && !$currentEmployee) {
            abort(403, 'Akun Anda tidak terhubung dengan data pegawai aktif.');
        }

        // Jika bukan manager, pastikan hanya bisa mengajukan untuk dirinya sendiri
        if (!$canManage && $currentEmployee && (int) $request->input('employee_id') !== $currentEmployee->id) {
            abort(403, 'Anda hanya dapat mengajukan cuti untuk diri Anda sendiri.');
        }

        $this->leaveService->createLeave(
            $request->validated(),
            $request->file('attachment')
        );

        return redirect()->route('employee-leaves.index')
            ->with('success', 'Permohonan cuti/izin berhasil diajukan dan sedang menunggu persetujuan.');
    }

    /**
     * Approve the specified leave request.
     */
    public function approve(EmployeeLeave $employeeLeave, Request $request): RedirectResponse
    {
        $user = $request->user();
        $canManage = $user->hasAnyRole(['Superadmin', 'Super Admin', 'Leader', 'Kepala Sekolah', 'Kepala TU', 'Admin']) ||
                     $user->hasAnyPermission(['staff.manage', 'staff.attendance', 'approvals.manage']);

        if (!$canManage) {
            abort(403, 'Anda tidak memiliki hak akses untuk menyetujui permohonan cuti.');
        }

        $this->leaveService->approveLeave($employeeLeave, $user->id);

        return redirect()->back()
            ->with('success', 'Permohonan cuti telah disetujui dan otomatis disinkronkan ke presensi pegawai.');
    }

    /**
     * Reject the specified leave request with mandatory reason.
     */
    public function reject(EmployeeLeave $employeeLeave, RejectEmployeeLeaveRequest $request): RedirectResponse
    {
        $user = $request->user();
        $canManage = $user->hasAnyRole(['Superadmin', 'Super Admin', 'Leader', 'Kepala Sekolah', 'Kepala TU', 'Admin']) ||
                     $user->hasAnyPermission(['staff.manage', 'staff.attendance', 'approvals.manage']);

        if (!$canManage) {
            abort(403, 'Anda tidak memiliki hak akses untuk menolak permohonan cuti.');
        }

        $validated = $request->validated();

        $this->leaveService->rejectLeave($employeeLeave, $user->id, $validated['rejection_reason']);

        return redirect()->back()
            ->with('success', 'Permohonan cuti telah ditolak.');
    }

    /**
     * Cancel the specified pending leave request.
     */
    public function cancel(EmployeeLeave $employeeLeave, Request $request): RedirectResponse
    {
        $user = $request->user();
        $currentEmployee = Employee::where('user_id', $user->id)->first();
        $canManage = $user->hasAnyRole(['Superadmin', 'Super Admin', 'Leader', 'Kepala Sekolah', 'Kepala TU', 'Admin']) ||
                     $user->hasAnyPermission(['staff.manage', 'staff.attendance', 'approvals.manage']);

        // Hanya pemilik permohonan atau admin yang berhak membatalkan
        if (!$canManage && (!$currentEmployee || $employeeLeave->employee_id !== $currentEmployee->id)) {
            abort(403, 'Anda tidak berhak membatalkan permohonan ini.');
        }

        try {
            $this->leaveService->cancelLeave($employeeLeave);
            return redirect()->back()->with('success', 'Permohonan cuti berhasil dibatalkan.');
        } catch (\DomainException $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}
