<?php

namespace App\Http\Controllers;

use App\Http\Requests\RejectStudentLeaveRequest;
use App\Http\Requests\StoreStudentLeaveRequest;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentLeave;
use App\Services\StudentLeaveService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentLeaveController extends Controller
{
    public function __construct(
        protected StudentLeaveService $leaveService
    ) {}

    /**
     * Display a listing of student leaves for teachers and administrative staff.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        // Cek apakah guru adalah wali kelas
        $employee = $user->employee;
        $homeroomClass = $employee?->homeroomClass;

        $canManageAll = $user->hasAnyRole(['Superadmin', 'Super Admin', 'Kepala Sekolah', 'Admin']) ||
                        $user->hasAnyPermission(['students.manage', 'attendance.manage']);

        $filters = [
            'status' => $request->query('status', 'all'),
            'permission_type' => $request->query('permission_type', 'all'),
            'school_class_id' => $request->query('school_class_id', $homeroomClass && !$canManageAll ? (string) $homeroomClass->id : 'all'),
            'year' => $request->query('year', Carbon::today()->year),
            'search' => $request->query('search', ''),
        ];

        $data = $this->leaveService->getLeaveList($filters, $user);

        // Daftar kelas untuk filter
        $classesQuery = SchoolClass::with('gradeLevel')->orderBy('name');
        if (!$canManageAll && $homeroomClass) {
            $classesQuery->where('id', $homeroomClass->id);
        }
        $classes = $classesQuery->get();

        // Daftar siswa aktif (jika ingin input izin manual oleh wali kelas/staf/orang tua/siswa)
        $studentsQuery = Student::where('status', 'aktif')->select('id', 'name', 'nisn', 'current_class_id')->orderBy('name');
        if (!$canManageAll) {
            if ($homeroomClass) {
                $studentsQuery->where('current_class_id', $homeroomClass->id);
            } elseif ($user->hasRole('Orang Tua')) {
                $childIds = $user->children()->pluck('students.id')->toArray();
                $studentsQuery->whereIn('id', !empty($childIds) ? $childIds : [0]);
            } elseif ($user->hasRole('Siswa')) {
                $studentsQuery->where('user_id', $user->id);
            } else {
                $studentsQuery->whereRaw('1 = 0');
            }
        }
        $students = $studentsQuery->get();

        return Inertia::render('StudentLeave/Index', [
            'leaves' => $data['leaves'],
            'stats' => $data['stats'],
            'filters' => $filters,
            'classes' => $classes,
            'students' => $students,
            'canManageAll' => $canManageAll,
            'homeroomClass' => $homeroomClass ? [
                'id' => $homeroomClass->id,
                'name' => $homeroomClass->name,
            ] : null,
            'permissionTypes' => StudentLeave::PERMISSION_TYPES,
            'statuses' => StudentLeave::STATUSES,
        ]);
    }

    /**
     * Store a newly created student leave request in storage.
     */
    public function store(StoreStudentLeaveRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();
        $canManageAll = $user && (
            $user->hasAnyRole(['Superadmin', 'Super Admin', 'Kepala Sekolah', 'Admin']) ||
            $user->hasAnyPermission(['students.manage', 'attendance.manage'])
        );

        if ($user && !$canManageAll) {
            $studentId = (int) $validated['student_id'];
            $homeroomClass = $user->employee?->homeroomClass;
            if ($homeroomClass) {
                $inClass = Student::where('id', $studentId)->where('current_class_id', $homeroomClass->id)->exists();
                if (!$inClass) {
                    abort(403, 'Anda hanya dapat mengajukan izin untuk siswa di kelas perwalian Anda.');
                }
            } elseif ($user->hasRole('Orang Tua')) {
                $isChild = $user->children()->where('students.id', $studentId)->exists();
                if (!$isChild) {
                    abort(403, 'Anda hanya dapat mengajukan izin untuk putra/putri Anda sendiri.');
                }
            } elseif ($user->hasRole('Siswa')) {
                $ownStudentId = Student::where('user_id', $user->id)->value('id');
                if (!$ownStudentId || $ownStudentId !== $studentId) {
                    abort(403, 'Anda hanya dapat mengajukan izin untuk akun Anda sendiri.');
                }
            } else {
                abort(403, 'Anda tidak memiliki hak akses untuk mengajukan permohonan izin siswa.');
            }
        }

        $this->leaveService->createLeave(
            $validated,
            $request->file('attachment'),
            $user?->id
        );

        return redirect()->back()
            ->with('success', 'Permohonan izin / sakit siswa berhasil diajukan dan sedang menunggu persetujuan.');
    }

    /**
     * Approve the specified student leave request.
     */
    public function approve(StudentLeave $studentLeave, Request $request): RedirectResponse
    {
        $user = $request->user();
        $this->authorizeAction($user, $studentLeave);

        $this->leaveService->approveLeave($studentLeave, $user->id);

        return redirect()->back()
            ->with('success', 'Izin siswa telah disetujui dan otomatis disinkronkan ke presensi kelas.');
    }

    /**
     * Reject the specified student leave request.
     */
    public function reject(StudentLeave $studentLeave, RejectStudentLeaveRequest $request): RedirectResponse
    {
        $user = $request->user();
        $this->authorizeAction($user, $studentLeave);

        $validated = $request->validated();

        $this->leaveService->rejectLeave($studentLeave, $user->id, $validated['rejection_reason']);

        return redirect()->back()
            ->with('success', 'Permohonan izin siswa telah ditolak.');
    }

    /**
     * Cancel the specified student leave request.
     */
    public function cancel(StudentLeave $studentLeave, Request $request): RedirectResponse
    {
        $user = $request->user();
        $canManageAll = $user->hasAnyRole(['Superadmin', 'Super Admin', 'Kepala Sekolah', 'Admin']) ||
                        $user->hasAnyPermission(['students.manage', 'attendance.manage']);

        if (!$canManageAll && $studentLeave->submitted_by_user_id !== $user->id) {
            abort(403, 'Anda tidak berhak membatalkan permohonan ini.');
        }

        try {
            $this->leaveService->cancelLeave($studentLeave);
            return redirect()->back()->with('success', 'Permohonan izin siswa berhasil dibatalkan.');
        } catch (\DomainException $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Helper to verify if the user is authorized to approve/reject for this student.
     */
    protected function authorizeAction($user, StudentLeave $studentLeave): void
    {
        $canManageAll = $user->hasAnyRole(['Superadmin', 'Super Admin', 'Kepala Sekolah', 'Admin']) ||
                        $user->hasAnyPermission(['students.manage', 'attendance.manage']);

        if ($canManageAll) {
            return;
        }

        // Cek apakah user adalah wali kelas dari kelas siswa bersangkutan
        $employee = $user->employee;
        $homeroomClass = $employee?->homeroomClass;

        if ($homeroomClass && $homeroomClass->id === $studentLeave->school_class_id) {
            return;
        }

        abort(403, 'Hanya Wali Kelas yang bersangkutan atau Bagian Kesiswaan yang dapat menyetujui izin ini.');
    }
}
