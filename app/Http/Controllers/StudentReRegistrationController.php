<?php

namespace App\Http\Controllers;

use App\Http\Requests\BatchAssignClassRequest;
use App\Http\Requests\InitiateStudentReRegistrationRequest;
use App\Http\Requests\StoreReRegistrationDispensationRequest;
use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\StudentReRegistration;
use App\Services\StudentReRegistrationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class StudentReRegistrationController extends Controller
{
    public function __construct(
        protected StudentReRegistrationService $service
    ) {}

    /**
     * Menampilkan dasbor Daftar Ulang & Kenaikan Kelas 3-Tahap.
     */
    public function index(Request $request): Response
    {
        $academicYears = AcademicYear::orderByDesc('start_date')->get();
        $activeYear = $academicYears->firstWhere('is_active', true) ?? $academicYears->first();

        // Default: from_year adalah tahun aktif, to_year adalah tahun berikutnya
        $fromYearId = $request->filled('from_year_id')
            ? (int) $request->input('from_year_id')
            : ($activeYear?->id ?? 1);

        $nextYear = AcademicYear::where('start_date', '>', $activeYear?->start_date ?? now())
            ->orderBy('start_date')
            ->first();

        $toYearId = $request->filled('to_year_id')
            ? (int) $request->input('to_year_id')
            : ($nextYear?->id ?? $activeYear?->id ?? 1);

        $fromClasses = SchoolClass::with('gradeLevel')
            ->where('academic_year_id', $fromYearId)
            ->orderBy('name')
            ->get();

        $toClasses = SchoolClass::with(['gradeLevel', 'homeRoomTeacher:id,name'])
            ->withCount(['enrollments' => function ($q) use ($toYearId) {
                $q->where('academic_year_id', $toYearId)->where('status', 'aktif');
            }])
            ->where('academic_year_id', $toYearId)
            ->orderBy('name')
            ->get()
            ->map(function ($c) {
                return [
                    'id' => $c->id,
                    'name' => $c->name,
                    'capacity' => $c->capacity,
                    'enrolled_count' => $c->enrollments_count,
                    'available_seats' => max(0, $c->capacity - $c->enrollments_count),
                    'home_room_teacher' => $c->homeRoomTeacher?->name,
                    'grade_level' => $c->gradeLevel?->name,
                ];
            });

        $gradeLevels = GradeLevel::orderBy('level_number')->get();

        // Query data pendaftaran ulang
        $query = StudentReRegistration::with([
            'student:id,name,nis,nisn,gender,phone,father_phone,mother_phone,guardian_phone',
            'fromClass:id,name,grade_level_id',
            'toClass:id,name,grade_level_id',
            'approver:id,name',
            'processor:id,name',
        ])
            ->where('from_academic_year_id', $fromYearId)
            ->where('to_academic_year_id', $toYearId);

        if ($request->filled('financial_status') && $request->financial_status !== 'all') {
            $query->where('financial_status', $request->financial_status);
        }

        if ($request->filled('registration_status') && $request->registration_status !== 'all') {
            $query->where('registration_status', $request->registration_status);
        }

        if ($request->filled('from_class_id')) {
            $query->where('from_class_id', $request->from_class_id);
        }

        if ($request->filled('search')) {
            $q = trim($request->search);
            $query->whereHas('student', function ($sq) use ($q) {
                $sq->where('name', 'like', "%{$q}%")
                    ->orWhere('nis', 'like', "%{$q}%")
                    ->orWhere('nisn', 'like', "%{$q}%");
            });
        }

        $perPageParam = $request->query('per_page', '50');
        if ($perPageParam === 'all' || (int) $perPageParam >= 500) {
            $perPageLimit = 1000;
        } else {
            $perPageLimit = in_array((int) $perPageParam, [15, 25, 50, 100]) ? (int) $perPageParam : 50;
        }

        $reRegistrations = $query->orderBy('registration_status')
            ->orderBy('id')
            ->paginate($perPageLimit)
            ->through(function ($r) {
                return [
                    'id' => $r->id,
                    'student_id' => $r->student_id,
                    'student' => $r->student ? [
                        'id' => $r->student->id,
                        'name' => $r->student->name,
                        'nis' => $r->student->nis,
                        'nisn' => $r->student->nisn,
                        'gender' => $r->student->gender,
                        'phone' => $r->student->phone,
                        'parent_phone' => $r->student->father_phone ?: ($r->student->mother_phone ?: $r->student->guardian_phone),
                        'photo_url' => null,
                    ] : null,
                    'from_class' => $r->fromClass?->name,
                    'to_class' => $r->toClass?->name,
                    'academic_status' => $r->academic_status,
                    'financial_status' => $r->financial_status,
                    'unpaid_invoices_count' => $r->unpaid_invoices_count,
                    'total_arrears_amount' => (float) $r->total_arrears_amount,
                    'dispensation_reason' => $r->dispensation_reason,
                    'dispensation_document_url' => $r->dispensation_document ? Storage::url($r->dispensation_document) : null,
                    'dispensation_target_date' => $r->dispensation_target_date?->format('Y-m-d'),
                    'approved_by' => $r->approver?->name,
                    'approved_at' => $r->approved_at?->format('Y-m-d H:i'),
                    'registration_status' => $r->registration_status,
                    'notes' => $r->notes,
                    'processed_by' => $r->processor?->name,
                    'completed_at' => $r->completed_at?->format('Y-m-d H:i'),
                ];
            })
            ->withQueryString();

        $stats = $this->service->getDashboardStats($fromYearId, $toYearId);

        return Inertia::render('Academic/ReRegistration/Index', [
            'academicYears' => $academicYears,
            'selectedFromYearId' => $fromYearId,
            'selectedToYearId' => $toYearId,
            'fromClasses' => $fromClasses,
            'toClasses' => $toClasses,
            'gradeLevels' => $gradeLevels,
            'reRegistrations' => $reRegistrations,
            'stats' => $stats,
            'filters' => [
                'from_year_id' => $fromYearId,
                'to_year_id' => $toYearId,
                'financial_status' => $request->query('financial_status', 'all'),
                'registration_status' => $request->query('registration_status', 'all'),
                'from_class_id' => $request->query('from_class_id', ''),
                'search' => $request->query('search', ''),
                'per_page' => $perPageParam,
            ],
        ]);
    }

    /**
     * Memuat dan mengaudit siswa dari tahun ajaran asal ke tahun ajaran tujuan.
     */
    public function initiate(InitiateStudentReRegistrationRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $results = $this->service->initiateReRegistration(
            (int) $validated['from_academic_year_id'],
            (int) $validated['to_academic_year_id'],
            !empty($validated['grade_level_id']) ? (int) $validated['grade_level_id'] : null,
            !empty($validated['from_class_id']) ? (int) $validated['from_class_id'] : null,
        );

        $count = count($results);

        return back()->with('success', "Berhasil menyinkronkan dan mengaudit kelayakan {$count} siswa.");
    }

    /**
     * Mengajukan dispensasi keuangan bersyarat.
     */
    public function storeDispensation(
        StoreReRegistrationDispensationRequest $request,
        StudentReRegistration $reRegistration
    ): RedirectResponse {
        $this->service->submitDispensation(
            $reRegistration,
            $request->validated(),
            $request->file('dispensation_document'),
            $request->user()->id
        );

        return back()->with('success', "Formulir dispensasi untuk siswa {$reRegistration->student?->name} berhasil disimpan.");
    }

    /**
     * Menyetujui pengajuan dispensasi keuangan.
     */
    public function approveDispensation(
        Request $request,
        StudentReRegistration $reRegistration
    ): RedirectResponse {
        $user = $request->user();
        $canApprove = $user->can('re_registration.dispensation')
            || $user->can('re_registration.manage')
            || $user->can('finance.approve')
            || $user->can('approvals.manage')
            || $user->hasAnyRole(['Superadmin', 'Admin', 'Leader', 'Kepala Sekolah', 'Kepala TU', 'admin', 'kepala_sekolah']);

        if (!$canApprove) {
            abort(403, 'Anda tidak memiliki hak akses untuk menyetujui dispensasi keuangan.');
        }

        $this->service->approveDispensation($reRegistration, $user->id);

        return back()->with('success', "Dispensasi pendaftaran ulang siswa {$reRegistration->student?->name} telah disetujui. Siswa siap ditempatkan di kelas.");
    }

    /**
     * Menempatkan siswa ke rombel kelas tahun ajaran baru (single/massal).
     */
    public function assignClass(BatchAssignClassRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $result = $this->service->assignClass(
            $validated['re_registration_ids'],
            (int) ($validated['to_class_id'] ?? 0),
            $validated['academic_status'],
            $request->user()->id
        );

        $count = $result['assigned_count'];
        $className = $result['target_class']?->name ?? 'kelas tujuan';

        return back()->with('success', "Berhasil menempatkan {$count} siswa ke rombel {$className}.");
    }

    /**
     * Membatalkan penempatan kelas siswa.
     */
    public function resetClass(Request $request, StudentReRegistration $reRegistration): RedirectResponse
    {
        abort_unless($request->user()->can('re_registration.manage'), 403, 'Anda tidak memiliki hak akses membatalkan penempatan kelas.');

        $this->service->resetClassAssignment($reRegistration, $request->user()->id);

        return back()->with('success', "Penempatan kelas siswa {$reRegistration->student?->name} telah dibatalkan.");
    }
}
