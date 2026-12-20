<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\AuditLog;
use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\Employee;
use App\Models\EmployeeAttendance;
use App\Models\EmployeeLeave;
use App\Models\ExpenseReimbursement;
use App\Models\Extracurricular;
use App\Models\ExtracurricularMember;
use App\Models\GradeLevel;
use App\Models\HsEvaluation;
use App\Models\HsLearningPlan;
use App\Models\IncomingLetter;
use App\Models\IndividualizedEducationPlan;
use App\Models\InterAccountLoan;
use App\Models\LearningMaterial;
use App\Models\MentoringSession;
use App\Models\OfficialLetter;
use App\Models\Room;
use App\Models\Schedule;
use App\Models\ScheduleWeeklyTopic;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentBranchTransfer;
use App\Models\StudentInvoice;
use App\Models\StudentLeave;
use App\Models\StudentReRegistration;
use App\Models\SubjectTopic;
use App\Models\SystemBackup;
use App\Models\TeachingJournal;
use App\Models\TrialClass;
use App\Models\TrialClassOffer;
use App\Models\User;
use App\Services\ParentPortalService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class DashboardController extends Controller
{
    public function __construct(
        protected ParentPortalService $parentPortalService
    ) {}

    /**
     * Menampilkan dasbor yang disesuaikan secara dinamis berdasarkan peran pengguna.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $today = Carbon::today()->toDateString();
        $startOfMonth = Carbon::today()->startOfMonth()->toDateString();

        // Deteksi peran pengguna (mendukung 9 role existing + 11 peran resmi HS Manajemen)
        $roles = $user->getRoleNames()->toArray();
        $isSuperadmin = in_array('Superadmin', $roles);
        $isLeader = in_array('Leader', $roles);
        $isIt = in_array('Divisi IT', $roles);
        $isAdmin = in_array('Admin', $roles) || $isSuperadmin;
        $isFinanceGov = in_array('Tata Kelola Keuangan', $roles);
        $isFinance = in_array('Bagian Keuangan', $roles) || $isFinanceGov;
        $isNonFinanceGov = in_array('Tata Kelola Non-Keuangan', $roles);
        $isKepalaTu = in_array('Kepala TU', $roles);
        $isWakasek = in_array('Wakil Kepala Sekolah', $roles) || in_array('Wakil Kurikulum', $roles);
        $isTeacher = in_array('Guru', $roles) || in_array('Guru Wali Kelas', $roles) || in_array('Guru Mata Pelajaran', $roles);
        $isSupportTeacher = in_array('Guru Support', $roles);
        $isPartner = in_array('Mitra Les', $roles);
        $isStaff = in_array('Karyawan', $roles);
        $isParent = in_array('Orang Tua', $roles);
        $isStudent = in_array('Siswa', $roles);

        // Menentukan primaryRole untuk tampilan awal
        $primaryRole = 'Admin';
        if ($isLeader && !$isSuperadmin) {
            $primaryRole = 'Leader';
        } elseif ($isIt && !$isSuperadmin && !$isAdmin) {
            $primaryRole = 'Divisi IT';
        } elseif ($isKepalaTu) {
            $primaryRole = 'Kepala TU';
        } elseif ($isNonFinanceGov && !$isSuperadmin && !$isAdmin) {
            $primaryRole = 'Tata Kelola Non-Keuangan';
        } elseif ($isFinanceGov && !$isSuperadmin && !$isAdmin) {
            $primaryRole = 'Tata Kelola Keuangan';
        } elseif ($isSuperadmin || $isAdmin || $isFinance) {
            $primaryRole = 'Admin';
        } elseif ($isWakasek) {
            $primaryRole = 'Wakil Kepala Sekolah';
        } elseif ($isSupportTeacher) {
            $primaryRole = 'Guru Support';
        } elseif ($isPartner) {
            $primaryRole = 'Mitra Les';
        } elseif ($isTeacher) {
            $primaryRole = 'Guru';
        } elseif ($isStaff) {
            $primaryRole = 'Karyawan';
        } elseif ($isParent) {
            $primaryRole = 'Orang Tua';
        } elseif ($isStudent) {
            $primaryRole = 'Siswa';
        }

        // Normalisasi role yang diminta melalui query parameter
        $roleMap = [
            'leader' => 'Leader',
            'divisi_it' => 'Divisi IT',
            'divisi it' => 'Divisi IT',
            'admin' => 'Admin',
            'kepala tu' => 'Kepala TU',
            'kepala_tu' => 'Kepala TU',
            'tata kelola non-keuangan' => 'Tata Kelola Non-Keuangan',
            'tata_kelola_non_keuangan' => 'Tata Kelola Non-Keuangan',
            'non_finance_gov' => 'Tata Kelola Non-Keuangan',
            'tata kelola keuangan' => 'Tata Kelola Keuangan',
            'tata_kelola_keuangan' => 'Tata Kelola Keuangan',
            'finance_gov' => 'Tata Kelola Keuangan',
            'wakasek' => 'Wakil Kepala Sekolah',
            'wakil kepala sekolah' => 'Wakil Kepala Sekolah',
            'guru' => 'Guru',
            'guru_support' => 'Guru Support',
            'guru support' => 'Guru Support',
            'mitra_les' => 'Mitra Les',
            'mitra les' => 'Mitra Les',
            'karyawan' => 'Karyawan',
            'orang tua' => 'Orang Tua',
            'orang_tua' => 'Orang Tua',
            'siswa' => 'Siswa',
        ];

        $requestedRole = strtolower(trim((string) $request->query('role', '')));
        $activeRole = $primaryRole;

        if ($isSuperadmin && isset($roleMap[$requestedRole])) {
            $activeRole = $roleMap[$requestedRole];
        }

        $roleKeyMap = [
            'Leader' => 'leader',
            'Divisi IT' => 'it',
            'Admin' => 'admin',
            'Kepala TU' => 'kepala_tu',
            'Tata Kelola Non-Keuangan' => 'non_finance_gov',
            'Tata Kelola Keuangan' => 'finance_gov',
            'Wakil Kepala Sekolah' => 'wakasek',
            'Guru' => 'guru',
            'Guru Support' => 'guru_support',
            'Mitra Les' => 'mitra_les',
            'Karyawan' => 'karyawan',
            'Orang Tua' => 'orang_tua',
            'Siswa' => 'siswa',
        ];
        $activeKey = $roleKeyMap[$activeRole] ?? 'admin';

        $dashboardData = [];

        // Optimasi Prioritas 2: Hanya load dan eksekusi query untuk peran yang sedang aktif dilihat.
        if ($activeKey === 'leader' && ($isLeader || $isAdmin)) {
            $dashboardData['leader'] = $this->getLeaderDashboardData($today, $startOfMonth);
        } elseif ($activeKey === 'it' && ($isIt || $isAdmin)) {
            $dashboardData['it'] = $this->getItDashboardData();
        } elseif ($activeKey === 'admin' && ($isAdmin || $isFinance || $isLeader)) {
            $dashboardData['admin'] = $this->getAdminDashboardData($today);
        } elseif ($activeKey === 'kepala_tu' && ($isKepalaTu || $isAdmin || $isLeader)) {
            $dashboardData['kepala_tu'] = $this->getKepalaTuDashboardData($today, $startOfMonth);
        } elseif ($activeKey === 'non_finance_gov' && ($isNonFinanceGov || $isAdmin || $isLeader || $isKepalaTu)) {
            $dashboardData['non_finance_gov'] = $this->getNonFinanceGovDashboardData($today);
        } elseif ($activeKey === 'finance_gov' && ($isFinanceGov || $isFinance || $isAdmin || $isLeader || $isKepalaTu)) {
            $dashboardData['finance_gov'] = $this->getFinanceGovDashboardData($today, $startOfMonth);
        } elseif ($activeKey === 'wakasek' && ($isWakasek || $isAdmin || $isLeader)) {
            $dashboardData['wakasek'] = $this->getVicePrincipalDashboardData($today);
        } elseif ($activeKey === 'guru' && ($isTeacher || $isAdmin || $isLeader)) {
            $dashboardData['guru'] = $this->getTeacherDashboardData($user, $today);
        } elseif ($activeKey === 'guru_support' && ($isSupportTeacher || $isAdmin || $isLeader)) {
            $dashboardData['guru_support'] = $this->getSupportTeacherDashboardData($user, $today);
        } elseif ($activeKey === 'mitra_les' && ($isPartner || $isAdmin || $isLeader)) {
            $dashboardData['mitra_les'] = $this->getPartnerDashboardData($user, $today);
        } elseif ($activeKey === 'karyawan' && ($isStaff || $isAdmin || $isLeader)) {
            $dashboardData['karyawan'] = $this->getStaffDashboardData($user, $today, $startOfMonth);
        } elseif ($activeKey === 'orang_tua' && ($isParent || $isAdmin || $isLeader)) {
            $dashboardData['orang_tua'] = $this->getParentDashboardData($user);
        } elseif ($activeKey === 'siswa' && ($isStudent || $isAdmin || $isLeader)) {
            $dashboardData['siswa'] = $this->getStudentDashboardData($user, $today);
        }

        $supportedSwitcherRoles = array_values(array_keys($roleKeyMap));
        $availableRoles = [$activeRole];
        if ($isSuperadmin) {
            $existingDbRoles = Role::whereIn('name', $supportedSwitcherRoles)->pluck('name')->all();
            $filteredRoles = array_values(array_filter(
                $supportedSwitcherRoles,
                fn (string $roleName) => in_array($roleName, $existingDbRoles, true)
            ));
            $availableRoles = ! empty($filteredRoles) ? $filteredRoles : [$activeRole];
        }

        return Inertia::render('Dashboard', [
            'primaryRole' => $primaryRole,
            'activeRole' => $activeRole,
            'availableRoles' => $availableRoles,
            'userRoles' => $roles,
            'dashboardData' => $dashboardData,
        ]);
    }

    /**
     * Mengambil statistik dan data operasional untuk peran Admin/Superadmin.
     */
    protected function getAdminDashboardData(string $today): array
    {
        $totalActiveStudents = Student::where('status', 'aktif')->count();
        $totalCandidateStudents = Student::where('status', 'calon_siswa')->count();
        $totalTeachers = Employee::where('is_active', true)->where('type', 'guru')->count();
        $totalStaff = Employee::where('is_active', true)->where('type', 'staf')->count();
        $totalClasses = SchoolClass::count();

        // Status SPP / Keuangan
        $totalUnpaidAmount = (float) StudentInvoice::whereNotIn('status', ['lunas', 'batal'])
            ->sum('remaining_amount');
        $overdueInvoicesCount = StudentInvoice::whereNotIn('status', ['lunas', 'batal'])
            ->where('due_date', '<', $today)
            ->count();

        // Presensi hari ini
        $employeeAttendanceToday = EmployeeAttendance::where('date', $today)->count();
        $studentAttendanceToday = StudentAttendance::where('date', $today)->count();

        // Log aktivitas sistem & backup
        $recentAuditLogs = AuditLog::with('user:id,name,email')
            ->latest()
            ->limit(5)
            ->get();

        $latestBackup = SystemBackup::latest()->first();

        // Data tambahan untuk Portal Taktis (FM27 Layout & Insights)
        $staffList = Employee::with(['subjects:id,name,code'])
            ->where('is_active', true)
            ->orderBy('type')
            ->orderBy('name')
            ->limit(25)
            ->get()
            ->map(function (Employee $emp) {
                $subjectNames = $emp->subjects->pluck('name')->implode(', ');
                return [
                    'id' => $emp->id,
                    'name' => $emp->name,
                    'nip' => $emp->nip,
                    'type' => $emp->type,
                    'unit' => $emp->type === 'guru' ? 'PENDIDIK' : 'MANAJEMEN',
                    'role' => $emp->type === 'guru'
                        ? ($subjectNames ? "Tutor {$subjectNames}" : 'Guru / Tutor Akademik')
                        : ($emp->specialization_notes ?: 'Staf Operasional & TU'),
                    'employment_status' => $emp->employment_status ?: 'Tetap',
                    'phone' => $emp->phone,
                    'email' => $emp->email,
                    'join_date' => $emp->join_date ? Carbon::parse($emp->join_date)->format('d/m/Y') : '-',
                    'max_student_capacity' => $emp->max_student_capacity ?? 20,
                    'subjects_count' => $emp->subjects->count(),
                ];
            });

        $facilities = Room::where('is_active', true)
            ->orderBy('name')
            ->limit(5)
            ->get(['id', 'name', 'code', 'type', 'building', 'capacity', 'is_active']);

        $totalCashBalance = (float) CashAccount::where('is_active', true)->sum('current_balance');
        $pendingRequestsCount = StudentLeave::where('status', 'pending')->count()
            + EmployeeLeave::where('status', 'pending')->count();
        $activeAcademicYear = AcademicYear::where('is_active', true)->value('name') ?? '2026/2027';
        $activeSemester = Semester::where('is_active', true)->value('name') ?? 'Ganjil';
        $graduatedStudents = Student::where('status', 'lulus')->count();

        return [
            'total_students' => $totalActiveStudents,
            'candidate_students' => $totalCandidateStudents,
            'graduated_students' => $graduatedStudents,
            'total_teachers' => $totalTeachers,
            'total_staff' => $totalStaff,
            'total_classes' => $totalClasses,
            'total_unpaid_amount' => $totalUnpaidAmount,
            'total_cash_balance' => $totalCashBalance,
            'overdue_invoices_count' => $overdueInvoicesCount,
            'pending_requests_count' => $pendingRequestsCount,
            'employee_attendance_today' => $employeeAttendanceToday,
            'student_attendance_today' => $studentAttendanceToday,
            'active_academic_year' => $activeAcademicYear,
            'active_semester' => $activeSemester,
            'recent_audit_logs' => $recentAuditLogs,
            'latest_backup' => $latestBackup,
            'staff_list' => $staffList,
            'facilities' => $facilities,
        ];
    }

    /**
     * Mengambil statistik dan data kegiatan mengajar untuk peran Guru.
     */
    protected function getTeacherDashboardData($user, string $today): array
    {
        $employee = Employee::where('user_id', $user->id)->first()
            ?? (!empty($user->email) ? Employee::where('email', $user->email)->first() : null)
            ?? (!empty($user->name) ? Employee::where('name', $user->name)->where('type', 'guru')->first() : null)
            ?? ($user->hasAnyRole(['Superadmin', 'Admin']) ? Employee::where('type', 'guru')->first() : null);

        $homeroomClass = null;
        $subjectsCount = 0;
        $todayAttendance = null;
        $pendingSubmissions = [];
        $totalPendingSubmissions = 0;
        $upcomingMentoring = [];
        $teacherTrialClasses = [];

        if ($employee) {
            $homeroomClass = SchoolClass::where('homeroom_teacher_id', $employee->id)
                ->withCount('students')
                ->first();

            $subjectsCount = $employee->subjects()->count();

            $todayAttendance = EmployeeAttendance::where('employee_id', $employee->id)
                ->where('date', $today)
                ->first();

            // Submisi tugas siswa yang belum dinilai
            $pendingQuery = AssignmentSubmission::whereNull('score')
                ->with(['student:id,name,nisn,current_class_id', 'assignment:id,title,subject_id']);

            $totalPendingSubmissions = (clone $pendingQuery)->count();
            $pendingSubmissions = $pendingQuery->latest()->limit(5)->get();

            // Sesi mentoring mendatang
            $upcomingMentoring = MentoringSession::where('mentor_id', $user->id)
                ->where('session_date', '>=', $today)
                ->with('student:id,name,learning_type')
                ->orderBy('session_date')
                ->orderBy('start_time')
                ->limit(4)
                ->get();

            // Jadwal Trial Class yang ditugaskan kepada guru ini (untuk diisi lembar observasinya)
            $teacherTrialClasses = TrialClass::with(['targetGradeLevel:id,name', 'room:id,name'])
                ->where(function ($q) use ($employee) {
                    $q->where('assigned_teacher_id', $employee->id)
                        ->orWhere('assigned_teacher_2_id', $employee->id);
                })
                ->whereIn('status', ['terjadwal', 'selesai'])
                ->orderByRaw("CASE WHEN status = 'terjadwal' THEN 0 ELSE 1 END")
                ->orderBy('scheduled_date')
                ->orderBy('scheduled_time_start')
                ->limit(20)
                ->get([
                    'id',
                    'registration_number',
                    'student_name',
                    'parent_name',
                    'target_grade_level_id',
                    'assigned_teacher_id',
                    'assigned_teacher_2_id',
                    'room_id',
                    'learning_type',
                    'session_type',
                    'scheduled_date',
                    'scheduled_time_start',
                    'scheduled_time_end',
                    'location_notes',
                    'status',
                    'teacher_feedback_notes',
                    'observation_sheet_data',
                ]);
        }

        return [
            'employee' => $employee ? $employee->load('subjects') : null,
            'homeroom_class' => $homeroomClass,
            'subjects_count' => $subjectsCount,
            'today_attendance' => $todayAttendance,
            'total_pending_submissions' => $totalPendingSubmissions,
            'pending_submissions' => $pendingSubmissions,
            'upcoming_mentoring' => $upcomingMentoring,
            'my_materials_count' => LearningMaterial::where('uploaded_by', $user->id)->count(),
            'schedule' => $this->getWeeklyScheduleForTeacher($employee),
            'trial_classes' => $teacherTrialClasses,
        ];
    }

    /**
     * Mengambil statistik dan presensi operasional untuk peran Karyawan/Staf.
     */
    protected function getStaffDashboardData($user, string $today, string $startOfMonth): array
    {
        $employee = Employee::where('user_id', $user->id)->first()
            ?? ($user->hasAnyRole(['Superadmin', 'Admin']) ? Employee::where('type', 'staf')->first() : null);

        $todayAttendance = null;
        $monthPresentCount = 0;
        $monthSickCount = 0;
        $monthLeaveCount = 0;

        if ($employee) {
            $todayAttendance = EmployeeAttendance::where('employee_id', $employee->id)
                ->where('date', $today)
                ->first();

            $monthStatusCounts = EmployeeAttendance::where('employee_id', $employee->id)
                ->whereBetween('date', [$startOfMonth, $today])
                ->selectRaw('status, COUNT(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status');

            $monthPresentCount = (int) ($monthStatusCounts['hadir'] ?? 0);
            $monthSickCount = (int) ($monthStatusCounts['sakit'] ?? 0);
            $monthLeaveCount = (int) (($monthStatusCounts['izin'] ?? 0) + ($monthStatusCounts['cuti'] ?? 0));
        }

        $totalActiveStaff = Employee::where('is_active', true)->where('type', 'staf')->count();
        $staffCheckedInToday = EmployeeAttendance::where('date', $today)
            ->whereHas('employee', fn($q) => $q->where('type', 'staf'))
            ->count();

        return [
            'employee' => $employee,
            'today_attendance' => $todayAttendance,
            'month_present_count' => $monthPresentCount,
            'month_sick_count' => $monthSickCount,
            'month_leave_count' => $monthLeaveCount,
            'total_active_staff' => $totalActiveStaff,
            'staff_checked_in_today' => $staffCheckedInToday,
        ];
    }

    /**
     * Mengambil data perkembangan dan pemantauan siswa untuk peran Orang Tua.
     */
    protected function getParentDashboardData($user): array
    {
        $availableChildren = $this->parentPortalService->getAvailableStudents($user);
        $primaryChild = $availableChildren->first();
        $childOverview = null;

        if ($primaryChild) {
            $childOverview = $this->parentPortalService->getStudentOverview($primaryChild);
        }

        return [
            'available_children' => $availableChildren,
            'active_child_overview' => $childOverview,
        ];
    }

    /**
     * Mengambil data akademik, jadwal, dan progres belajar untuk peran Siswa.
     */
    protected function getStudentDashboardData($user, string $today): array
    {
        $student = Student::where('user_id', $user->id)->first()
            ?? ($user->hasAnyRole(['Superadmin', 'Admin']) ? Student::where('status', 'aktif')->first() : null);

        $studentAttendanceToday = null;
        $attendanceRate = 100;
        $pendingAssignments = [];
        $recentGrades = [];
        $newMaterials = [];
        $iepProgress = 0;
        $portfoliosCount = 0;

        if ($student) {
            $student->loadMissing(['currentClass.academicYear', 'currentClass.homeroomTeacher', 'currentClass.gradeLevel']);

            $studentAttendanceToday = StudentAttendance::where('student_id', $student->id)
                ->where('date', $today)
                ->first();

            // 30 hari terakhir kehadiran
            $recentStatuses = StudentAttendance::where('student_id', $student->id)
                ->latest('date')
                ->limit(30)
                ->pluck('status');

            $totalPastAttendances = $recentStatuses->count();
            if ($totalPastAttendances > 0) {
                $pastAttendanceCounts = $recentStatuses->countBy();
                $presents = (int) ($pastAttendanceCounts['hadir'] ?? 0);
                $attendanceRate = round(($presents / $totalPastAttendances) * 100);
            }

            $studentClassId = $student->current_class_id;
            $studentGradeLevelId = $student->currentClass?->grade_level_id;

            // Tugas aktif yang belum dikumpulkan
            $pendingAssignments = Assignment::where(function ($q) {
                $q->where('status', 'published')
                    ->orWhereNull('status');
            })
                ->where('due_date', '>=', $today)
                ->whereDoesntHave('submissions', fn($q) => $q->where('student_id', $student->id))
                ->where(function ($q) use ($studentClassId, $studentGradeLevelId) {
                    if ($studentClassId) {
                        $q->where('school_class_id', $studentClassId);
                    }
                    if ($studentGradeLevelId) {
                        $q->orWhere(function ($sub) use ($studentGradeLevelId, $studentClassId) {
                            $sub->where('grade_level_id', $studentGradeLevelId)
                                ->where(function ($c) use ($studentClassId) {
                                    $c->whereNull('school_class_id')
                                        ->when($studentClassId, fn($sq) => $sq->orWhere('school_class_id', $studentClassId));
                                });
                        });
                    }
                    $q->orWhere(function ($sub) {
                        $sub->whereNull('grade_level_id')
                            ->whereNull('school_class_id');
                    });
                })
                ->with('subject:id,name,code')
                ->orderBy('due_date')
                ->limit(5)
                ->get();

            // Materi pembelajaran terkini
            $newMaterials = LearningMaterial::where('is_published', true)
                ->where(function ($q) use ($studentClassId, $studentGradeLevelId) {
                    if ($studentClassId) {
                        $q->where('school_class_id', $studentClassId);
                    }
                    if ($studentGradeLevelId) {
                        $q->orWhere(function ($sub) use ($studentGradeLevelId, $studentClassId) {
                            $sub->where('grade_level_id', $studentGradeLevelId)
                                ->where(function ($c) use ($studentClassId) {
                                    $c->whereNull('school_class_id')
                                        ->when($studentClassId, fn($sq) => $sq->orWhere('school_class_id', $studentClassId));
                                });
                        });
                    }
                    $q->orWhere(function ($sub) {
                        $sub->whereNull('grade_level_id')
                            ->whereNull('school_class_id');
                    });
                })
                ->with('subject:id,name,code')
                ->latest()
                ->limit(4)
                ->get();

            // Nilai terbaru
            $recentGrades = AssignmentSubmission::where('student_id', $student->id)
                ->whereNotNull('score')
                ->with('assignment.subject')
                ->latest('updated_at')
                ->limit(4)
                ->get();

            // IEP progress jika homeschooling
            if ($student->learning_type === 'homeschooling') {
                $activeIep = IndividualizedEducationPlan::where('student_id', $student->id)
                    ->withCount([
                        'goals',
                        'goals as achieved_goals_count' => fn($q) => $q->where('status', 'tercapai'),
                    ])
                    ->latest('id')
                    ->first();

                if ($activeIep && $activeIep->goals_count > 0) {
                    $iepProgress = round(($activeIep->achieved_goals_count / $activeIep->goals_count) * 100);
                }
            }

            $portfoliosCount = $student->portfolios()->count();
        }

        return [
            'student' => $student,
            'today_attendance' => $studentAttendanceToday,
            'attendance_rate' => $attendanceRate,
            'pending_assignments' => $pendingAssignments,
            'recent_grades' => $recentGrades,
            'new_materials' => $newMaterials,
            'iep_progress' => $iepProgress,
            'portfolios_count' => $portfoliosCount,
            'schedule' => $this->getWeeklyScheduleForStudent($student),
        ];
    }

    /**
     * Menghasilkan struktur jadwal pelajaran mingguan dan jadwal hari ini untuk siswa.
     */
    /**
     * Menghasilkan struktur jadwal pelajaran mingguan dan jadwal hari ini untuk siswa.
     */
    protected function getWeeklyScheduleForStudent(?Student $student): array
    {
        $dayOfWeek = Carbon::now()->locale('id')->isoFormat('dddd');

        if (!$student || !$student->currentClass) {
            return [
                'weekly' => [],
                'today' => [],
                'day_name' => $dayOfWeek,
                'has_class' => false,
            ];
        }

        $className = $student->currentClass->name;
        $classId = $student->current_class_id;

        // Cek apakah ada jadwal riil di database untuk rombel siswa ini (termasuk penempatan lintas kelas)
        $realSchedules = app(\App\Services\ScheduleService::class)->getEffectiveSchedulesForStudent($student);

        if ($realSchedules->isNotEmpty()) {
            $weekly = [
                'Senin' => [],
                'Selasa' => [],
                'Rabu' => [],
                'Kamis' => [],
                'Jumat' => [],
                'Sabtu' => [],
            ];

            foreach ($realSchedules as $sched) {
                $day = $sched->day_of_week;
                if (!isset($weekly[$day])) {
                    $weekly[$day] = [];
                }

                $weekly[$day][] = [
                    'time' => substr($sched->start_time, 0, 5) . ' - ' . substr($sched->end_time, 0, 5),
                    'subject' => $sched->subject?->name ?? 'Mata Pelajaran',
                    'code' => $sched->subject?->code ?? '-',
                    'teacher' => $sched->employee?->name ?? 'Guru Pengampu',
                    'room' => $sched->room ?? "Ruang {$className}",
                    'topic' => $sched->topic,
                ];
            }

            $todayItems = $weekly[$dayOfWeek] ?? [];

            return [
                'weekly' => $weekly,
                'today' => $todayItems,
                'day_name' => $dayOfWeek,
                'has_class' => true,
            ];
        }

        // Jika belum ada jadwal riil di database, kembalikan jadwal kosong (tanpa data dummy)
        return [
            'weekly' => [],
            'today' => [],
            'day_name' => $dayOfWeek,
            'has_class' => true,
        ];
    }

    /**
     * Menghasilkan struktur jadwal mengajar mingguan dan jadwal hari ini untuk guru.
     */
    protected function getWeeklyScheduleForTeacher(?Employee $employee): array
    {
        $dayOfWeek = Carbon::now()->locale('id')->isoFormat('dddd');
        $currentMonday = Carbon::now()->startOfWeek(Carbon::MONDAY);

        $weeks = [];
        $weekLabels = ['Minggu Ini', 'Minggu Depan', '+2 Minggu', '+3 Minggu'];
        for ($i = 0; $i < 4; $i++) {
            $weekStart = $currentMonday->copy()->addWeeks($i);
            $weekEnd = $weekStart->copy()->addDays(5);
            $weeks[] = [
                'week_start_date' => $weekStart->toDateString(),
                'label' => $weekLabels[$i],
                'range_label' => $weekStart->copy()->locale('id')->translatedFormat('d M')
                    . ' - '
                    . $weekEnd->copy()->locale('id')->translatedFormat('d M Y'),
            ];
        }

        $currentWeekStartStr = $weeks[0]['week_start_date'];
        $lastWeekStartStr = $weeks[3]['week_start_date'];

        if (!$employee) {
            return [
                'weekly' => [],
                'today' => [],
                'day_name' => $dayOfWeek,
                'current_week_start' => $currentWeekStartStr,
                'weeks' => $weeks,
                'subject_topics' => [],
            ];
        }

        // Cek apakah ada jadwal riil di database untuk guru ini
        $realSchedules = Schedule::where('employee_id', $employee->id)
            ->where('is_active', true)
            ->with([
                'subject',
                'schoolClass',
                'weeklyTopics' => fn($q) => $q->whereBetween('week_start_date', [$currentWeekStartStr, $lastWeekStartStr]),
            ])
            ->orderBy('start_time')
            ->get();

        if ($realSchedules->isNotEmpty()) {
            $subjectIds = $realSchedules->pluck('subject_id')->filter()->unique()->values();
            $subjectTopics = SubjectTopic::whereIn('subject_id', $subjectIds)
                ->where('is_active', true)
                ->orderBy('order')
                ->orderBy('id')
                ->get(['id', 'subject_id', 'grade_level_id', 'name', 'code', 'description', 'order'])
                ->map(fn($t) => [
                    'id' => $t->id,
                    'subject_id' => $t->subject_id,
                    'grade_level_id' => $t->grade_level_id,
                    'name' => $t->name,
                    'code' => $t->code,
                    'description' => $t->description,
                    'order' => $t->order,
                ])
                ->values()
                ->all();

            $todayDateStr = Carbon::today()->toDateString();
            $todayClassIds = $realSchedules->pluck('school_class_id')->filter()->unique()->values();

            $attendancePairsToday = StudentAttendance::whereDate('date', $todayDateStr)
                ->where('attendance_type', 'mapel')
                ->whereIn('school_class_id', $todayClassIds)
                ->whereIn('subject_id', $subjectIds)
                ->select('school_class_id', 'subject_id')
                ->distinct()
                ->get()
                ->mapWithKeys(fn($r) => ["{$r->school_class_id}_{$r->subject_id}" => true])
                ->all();

            $journalPairsToday = TeachingJournal::whereDate('journal_date', $todayDateStr)
                ->whereIn('school_class_id', $todayClassIds)
                ->whereIn('subject_id', $subjectIds)
                ->select('school_class_id', 'subject_id')
                ->distinct()
                ->get()
                ->mapWithKeys(fn($r) => ["{$r->school_class_id}_{$r->subject_id}" => true])
                ->all();

            $weekly = [
                'Senin' => [],
                'Selasa' => [],
                'Rabu' => [],
                'Kamis' => [],
                'Jumat' => [],
                'Sabtu' => [],
            ];

            foreach ($realSchedules as $sched) {
                $day = $sched->day_of_week;
                if (!isset($weekly[$day])) {
                    $weekly[$day] = [];
                }

                $wtMap = [];
                foreach ($sched->weeklyTopics as $wt) {
                    $wKey = $wt->week_start_date instanceof Carbon
                        ? $wt->week_start_date->toDateString()
                        : substr((string) $wt->week_start_date, 0, 10);
                    $wtMap[$wKey] = [
                        'id' => $wt->id,
                        'topic' => $wt->topic,
                        'subject_topic_id' => $wt->subject_topic_id,
                        'notes' => $wt->notes,
                    ];
                }

                $currentWt = $wtMap[$currentWeekStartStr] ?? null;
                $pairKey = "{$sched->school_class_id}_{$sched->subject_id}";

                $weekly[$day][] = [
                    'id' => $sched->id,
                    'school_class_id' => $sched->school_class_id,
                    'subject_id' => $sched->subject_id,
                    'grade_level_id' => $sched->schoolClass?->grade_level_id,
                    'time' => substr($sched->start_time, 0, 5) . ' - ' . substr($sched->end_time, 0, 5),
                    'class_name' => $sched->schoolClass?->name ?? 'Kelas',
                    'subject' => $sched->subject?->name ?? 'Mata Pelajaran',
                    'room' => $sched->room ?? ($sched->schoolClass ? "Ruang {$sched->schoolClass->name}" : 'Ruang Kelas'),
                    'default_topic' => $sched->topic,
                    'topic' => $currentWt['topic'] ?? $sched->topic ?? 'Topik belum diatur',
                    'has_weekly_topic' => (bool) $currentWt,
                    'weekly_topic_notes' => $currentWt['notes'] ?? null,
                    'weekly_topics' => $wtMap,
                    'attendance_done' => !empty($attendancePairsToday[$pairKey]),
                    'journal_done' => !empty($journalPairsToday[$pairKey]),
                ];
            }

            $todayItems = $weekly[$dayOfWeek] ?? [];

            return [
                'weekly' => $weekly,
                'today' => $todayItems,
                'day_name' => $dayOfWeek,
                'current_week_start' => $currentWeekStartStr,
                'weeks' => $weeks,
                'subject_topics' => $subjectTopics,
            ];
        }

        // Jika belum ada jadwal riil di database, kembalikan jadwal kosong (tanpa data dummy)
        return [
            'weekly' => [],
            'today' => [],
            'day_name' => $dayOfWeek,
            'current_week_start' => $currentWeekStartStr,
            'weeks' => $weeks,
            'subject_topics' => [],
        ];
    }

    /**
     * Dasbor Eksekutif Leader (Pembina / Direktur / Kepsek Utama) — Helicopter View Lintas Kampus.
     */
    protected function getLeaderDashboardData(string $today, string $startOfMonth): array
    {
        $totalActiveStudents = Student::where('status', 'aktif')->count();
        $totalCapacity = (int) SchoolClass::sum('capacity');
        $totalBranches = SchoolBranch::where('is_active', true)->count();

        $totalCashBalance = (float) CashAccount::where('is_active', true)->sum('current_balance');
        $totalUnpaidAmount = (float) StudentInvoice::whereIn('status', ['belum_bayar', 'sebagian', 'terlambat'])
            ->selectRaw('COALESCE(SUM(total_amount - paid_amount), 0) as total')
            ->value('total');

        $monthlyCashIn = (float) CashTransaction::where('type', 'in')
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->sum('amount');
        $monthlyCashOut = (float) CashTransaction::where('type', 'out')
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->sum('amount');

        $cashPockets = $this->getDynamicCashPockets();

        // Real-time kondisi sekolah hari ini
        $totalActiveEmployees = Employee::where('is_active', true)->count();
        $employeesPresentToday = EmployeeAttendance::where('date', $today)->where('status', 'hadir')->count();
        $employeesLeaveToday = EmployeeAttendance::where('date', $today)->whereIn('status', ['izin', 'sakit', 'cuti'])->count();
        $studentsPresentToday = StudentAttendance::where('date', $today)->where('status', 'hadir')->count();
        $studentsAbsentToday = StudentAttendance::where('date', $today)->whereIn('status', ['izin', 'sakit', 'alpa'])->count();
        $trialClassesToday = TrialClass::whereDate('scheduled_date', $today)->where('status', 'terjadwal')->count();

        // Ringkasan CRM / Trial Class Funnel yang akurat
        $trialInquiries = TrialClass::where('status', 'inquiry')->count();
        $trialLeadsCount = TrialClass::where('status', '!=', 'inquiry')->count();
        $trialScheduledOrPending = TrialClass::whereIn('status', ['pendaftaran', 'terjadwal'])->count();
        $trialAwaitingContract = TrialClassOffer::where('student_contract_status', 'menunggu_ttd')
            ->whereNull('converted_student_id')
            ->count();
        $trialConvertedCount = TrialClassOffer::whereNotNull('converted_student_id')->count();

        // Antrean Approval Strategis Ketua Yayasan
        $pendingDispensationItems = StudentReRegistration::with([
            'student:id,name,nis',
            'toAcademicYear:id,name',
        ])
            ->whereNotNull('dispensation_reason')
            ->whereNull('approved_at')
            ->latest()
            ->limit(8)
            ->get(['id', 'student_id', 'to_academic_year_id', 'dispensation_reason', 'financial_status', 'total_arrears_amount']);

        $pendingLeaveItems = EmployeeLeave::with('employee:id,name,position')
            ->where('status', 'pending')
            ->latest()
            ->limit(8)
            ->get(['id', 'employee_id', 'leave_type', 'start_date', 'end_date', 'total_days', 'reason', 'status']);

        $pendingTransferItems = StudentBranchTransfer::with([
            'student:id,name,nis',
            'fromBranch:id,name',
            'toBranch:id,name',
        ])
            ->whereIn('status', ['pending_central', 'approved_destination'])
            ->latest()
            ->limit(8)
            ->get(['id', 'transfer_number', 'student_id', 'from_branch_id', 'to_branch_id', 'reason', 'status']);

        $pendingDispensations = StudentReRegistration::whereNotNull('dispensation_reason')
            ->whereNull('approved_at')
            ->count();
        $pendingLeaves = EmployeeLeave::where('status', 'pending')->count();
        $pendingTransfers = StudentBranchTransfer::whereIn('status', ['pending_central', 'approved_destination'])->count();
        $pendingReimbursements = ExpenseReimbursement::where('status', 'pending')->count();

        $pendingReimbursementItems = ExpenseReimbursement::with([
            'requester:id,name',
            'employee:id,name',
            'expenseCategory:id,name',
        ])
            ->where('status', 'pending')
            ->latest()
            ->limit(8)
            ->get(['id', 'user_id', 'employee_id', 'expense_category_id', 'title', 'description', 'amount', 'expense_date', 'status']);

        // Indikator Mutu Pembelajaran (Satu Unit Data / CPA & Montessori)
        $totalPlans = HsLearningPlan::count();
        $agreedPlans = HsLearningPlan::where('parent_agreed', true)->count();
        $cpaPlans = HsLearningPlan::where('learning_method', 'like', '%CPA%')
            ->orWhereNotNull('singapore_math_cpa_stage')
            ->count();
        $montessoriPlans = HsLearningPlan::where('learning_method', 'like', '%Montessori%')->count();
        $totalEvaluations = HsEvaluation::count();
        $avgMasteryScore = round((float) HsEvaluation::avg('mastery_score'), 1);
        $parentFeedbackCount = HsEvaluation::whereNotNull('parent_feedback')->count();

        // Arus Kas Detail (Masuk & Keluar Bulan Ini + Mutasi Terbaru)
        $monthlyTx = CashTransaction::with(['incomeCategory:id,name', 'expenseCategory:id,name'])
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->get(['id', 'type', 'income_category_id', 'expense_category_id', 'source_type', 'amount', 'description']);

        $inflowByCategory = $monthlyTx->where('type', 'in')
            ->groupBy(fn ($tx) => $tx->incomeCategory?->name ?: ($tx->source_type ? ucwords(str_replace('_', ' ', $tx->source_type)) : 'Pemasukan Lainnya'))
            ->map(fn ($group, $label) => ['label' => $label, 'total' => (float) $group->sum('amount'), 'count' => $group->count()])
            ->sortByDesc('total')
            ->values()
            ->take(6)
            ->all();

        $outflowByCategory = $monthlyTx->where('type', 'out')
            ->groupBy(fn ($tx) => $tx->expenseCategory?->name ?: ($tx->source_type ? ucwords(str_replace('_', ' ', $tx->source_type)) : 'Pengeluaran Operasional'))
            ->map(fn ($group, $label) => ['label' => $label, 'total' => (float) $group->sum('amount'), 'count' => $group->count()])
            ->sortByDesc('total')
            ->values()
            ->take(6)
            ->all();

        $recentCashTransactions = CashTransaction::with([
            'cashAccount:id,name',
            'incomeCategory:id,name',
            'expenseCategory:id,name',
        ])
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->limit(12)
            ->get([
                'id',
                'transaction_number',
                'cash_account_id',
                'type',
                'income_category_id',
                'expense_category_id',
                'source_type',
                'transaction_date',
                'amount',
                'payment_method',
                'recipient_or_payer',
                'description',
                'fund_pocket',
            ]);

        $branches = SchoolBranch::where('is_active', true)
            ->withCount(['students as active_students_count' => fn($q) => $q->where('status', 'aktif')])
            ->orderBy('name')
            ->limit(8)
            ->get(['id', 'name', 'type', 'city']);

        return [
            'last_updated_at' => now()->format('H:i:s') . ' WIB',
            'total_students' => $totalActiveStudents,
            'total_capacity' => $totalCapacity,
            'capacity_ratio' => $totalCapacity > 0 ? round(($totalActiveStudents / $totalCapacity) * 100, 1) : 0,
            'total_branches' => $totalBranches,
            'total_cash_balance' => $totalCashBalance,
            'total_unpaid_amount' => $totalUnpaidAmount,
            'monthly_cash_in' => $monthlyCashIn,
            'monthly_cash_out' => $monthlyCashOut,
            'realtime_pulse' => [
                'total_employees' => $totalActiveEmployees,
                'employees_present_today' => $employeesPresentToday,
                'employees_leave_today' => $employeesLeaveToday,
                'students_present_today' => $studentsPresentToday,
                'students_absent_today' => $studentsAbsentToday,
                'trial_classes_today' => $trialClassesToday,
            ],
            'cash_pockets' => $cashPockets,
            'cash_flow_detail' => [
                'inflow_by_category' => $inflowByCategory,
                'outflow_by_category' => $outflowByCategory,
                'recent_transactions' => $recentCashTransactions,
            ],
            'learning_quality' => [
                'total_plans' => $totalPlans,
                'agreed_plans' => $agreedPlans,
                'cpa_plans' => $cpaPlans,
                'montessori_plans' => $montessoriPlans,
                'total_evaluations' => $totalEvaluations,
                'avg_mastery_score' => $avgMasteryScore,
                'parent_feedback_count' => $parentFeedbackCount,
            ],
            'crm_pipeline' => [
                'inquiries' => $trialInquiries,
                'total_leads' => $trialLeadsCount,
                'pending_scheduled' => $trialScheduledOrPending,
                'awaiting_contract' => $trialAwaitingContract,
                'converted' => $trialConvertedCount,
            ],
            'approvals_pending' => [
                'dispensations' => $pendingDispensations,
                'employee_leaves' => $pendingLeaves,
                'branch_transfers' => $pendingTransfers,
                'reimbursements' => $pendingReimbursements,
                'total' => $pendingDispensations + $pendingLeaves + $pendingTransfers + $pendingReimbursements,
            ],
            'pending_leave_items' => $pendingLeaveItems,
            'pending_dispensation_items' => $pendingDispensationItems,
            'pending_transfer_items' => $pendingTransferItems,
            'pending_reimbursement_items' => $pendingReimbursementItems,
            'branches' => $branches,
            'today' => $today,
        ];
    }

    /**
     * Dasbor Divisi IT — Telemetri Sistem, RBAC, Backup & Audit Trail.
     */
    protected function getItDashboardData(): array
    {
        $latestBackup = SystemBackup::orderByDesc('created_at')->first(['id', 'filename', 'size_bytes', 'status', 'created_at']);
        $recentAudits = AuditLog::with('user:id,name')
            ->latest()
            ->limit(6)
            ->get(['id', 'user_id', 'action', 'module', 'description', 'created_at']);

        return [
            'total_users' => User::count(),
            'total_roles' => Role::count(),
            'total_permissions' => Permission::count(),
            'total_audits' => AuditLog::count(),
            'latest_backup' => $latestBackup ? [
                'filename' => $latestBackup->filename,
                'status' => $latestBackup->status,
                'created_at' => $latestBackup->created_at?->diffForHumans(),
            ] : null,
            'recent_audits' => $recentAudits->map(fn($log) => [
                'id' => $log->id,
                'user_name' => $log->user?->name ?? 'System',
                'action' => $log->action,
                'module' => $log->module,
                'description' => $log->description,
                'time_ago' => $log->created_at?->diffForHumans(),
            ]),
        ];
    }

    /**
     * Dasbor Wakil Kepala Sekolah (Koordinator Tim Guru & Kurikulum).
     */
    protected function getVicePrincipalDashboardData(string $today): array
    {
        $teachers = Employee::withCount('subjects')
            ->where('is_active', true)
            ->where('type', 'guru')
            ->orderBy('name')
            ->limit(8)
            ->get(['id', 'name', 'nip', 'employment_status']);

        return [
            'total_teachers' => Employee::where('is_active', true)->where('type', 'guru')->count(),
            'total_classes' => SchoolClass::count(),
            'total_ieps' => IndividualizedEducationPlan::count(),
            'journals_today' => TeachingJournal::whereDate('journal_date', $today)->count(),
            'teachers' => $teachers,
        ];
    }

    /**
     * Dasbor Guru Support (Shadow / Learning Support Specialist).
     */
    protected function getSupportTeacherDashboardData($user, string $today): array
    {
        $ieps = IndividualizedEducationPlan::with(['student:id,name,nis', 'homeroomTeacher:id,name'])
            ->latest()
            ->limit(6)
            ->get(['id', 'student_id', 'homeroom_teacher_id', 'academic_year_id', 'learning_style', 'status']);

        $shadowCandidates = TrialClass::whereIn('status', ['selesai', 'terjadwal', 'pending'])
            ->latest()
            ->limit(6)
            ->get(['id', 'student_name', 'registration_number', 'status', 'scheduled_date']);

        return [
            'active_ieps_count' => IndividualizedEducationPlan::count(),
            'mentoring_sessions_count' => MentoringSession::count(),
            'trial_observations_count' => TrialClass::count(),
            'ieps' => $ieps->map(fn($iep) => [
                'id' => $iep->id,
                'student_name' => $iep->student?->name ?? '-',
                'nis' => $iep->student?->nis ?? '-',
                'learning_style' => $iep->learning_style ?? 'Adaptif',
                'status' => $iep->status ?? 'active',
            ]),
            'shadow_candidates' => $shadowCandidates,
            'today' => $today,
        ];
    }

    /**
     * Dasbor Mitra Les (External / Specialist Partner).
     */
    protected function getPartnerDashboardData($user, string $today): array
    {
        $clubs = Extracurricular::withCount('members')
            ->where('is_active', true)
            ->orderBy('name')
            ->limit(8)
            ->get(['id', 'name', 'category', 'day_of_week', 'start_time', 'end_time', 'quota']);

        return [
            'total_clubs' => Extracurricular::where('is_active', true)->count(),
            'total_members' => (int) $clubs->sum('members_count'),
            'clubs' => $clubs,
            'today' => $today,
        ];
    }

    /**
     * Dasbor Kepala TU — Mengelola Finance, Siswa, SDM, Akademik, Persuratan & Orang Tua.
     */
    protected function getKepalaTuDashboardData(string $today, string $startOfMonth): array
    {
        $activeYear = AcademicYear::where('is_active', true)->first();
        $activeSemester = Semester::where('is_active', true)->first();

        $totalCashBalance = (float) CashAccount::where('is_active', true)->sum('current_balance');
        $monthlyCashIn = (float) CashTransaction::where('type', 'in')
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->sum('amount');
        $monthlyCashOut = (float) CashTransaction::where('type', 'out')
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->sum('amount');
        $totalUnpaidAmount = (float) StudentInvoice::whereIn('status', ['belum_bayar', 'sebagian', 'terlambat'])
            ->selectRaw('COALESCE(SUM(total_amount - paid_amount), 0) as total')
            ->value('total');

        $cashPockets = $this->getDynamicCashPockets();

        $pendingEmployeeLeaves = EmployeeLeave::with('employee:id,name,position')
            ->where('status', 'pending')
            ->latest()
            ->limit(6)
            ->get(['id', 'employee_id', 'leave_type', 'start_date', 'end_date', 'total_days', 'reason', 'status']);

        $pendingStudentLeaves = StudentLeave::with('student:id,name,nis')
            ->where('status', 'pending')
            ->latest()
            ->limit(6)
            ->get(['id', 'student_id', 'permission_type', 'start_date', 'end_date', 'reason', 'status']);

        $recentIncomingLetters = IncomingLetter::latest('received_date')
            ->limit(6)
            ->get(['id', 'reference_number', 'sender', 'subject', 'received_date', 'urgency', 'status']);

        $pendingAdmissions = TrialClass::with([
            'targetGradeLevel:id,name',
        ])
            ->whereIn('status', ['inquiry', 'pendaftaran'])
            ->orderByRaw("CASE status WHEN 'inquiry' THEN 0 WHEN 'pendaftaran' THEN 1 ELSE 2 END")
            ->latest('id')
            ->limit(10)
            ->get();

        $totalActiveStudents = Student::where('status', 'aktif')->count();
        $totalCapacity = (int) SchoolClass::sum('capacity');

        return [
            'last_updated_at' => now()->format('H:i:s') . ' WIB',
            'school_pulse' => [
                'employees_present_today' => EmployeeAttendance::where('date', $today)->where('status', 'hadir')->count(),
                'total_employees' => Employee::where('is_active', true)->count(),
                'students_present_today' => StudentAttendance::where('date', $today)->where('status', 'hadir')->count(),
                'total_active_students' => $totalActiveStudents,
                'total_capacity' => $totalCapacity,
                'trial_classes_today' => TrialClass::whereDate('scheduled_date', $today)->where('status', 'terjadwal')->count(),
            ],
            'finance' => [
                'total_cash_balance' => $totalCashBalance,
                'monthly_cash_in' => $monthlyCashIn,
                'monthly_cash_out' => $monthlyCashOut,
                'total_unpaid_amount' => $totalUnpaidAmount,
                'pending_reimbursements' => ExpenseReimbursement::where('status', 'pending')->count(),
                'cash_pockets' => $cashPockets,
            ],
            'students' => [
                'total_active' => $totalActiveStudents,
                'trial_inquiries' => TrialClass::where('status', 'inquiry')->count(),
                'trial_active' => TrialClass::whereIn('status', ['pendaftaran', 'terjadwal', 'selesai'])->count(),
                'pending_re_registrations' => StudentReRegistration::where('registration_status', 'pending')->count(),
            ],
            'hr' => [
                'total_employees' => Employee::where('is_active', true)->count(),
                'present_today' => EmployeeAttendance::where('date', $today)->where('status', 'hadir')->count(),
                'pending_leaves' => EmployeeLeave::where('status', 'pending')->count(),
            ],
            'academic' => [
                'active_year' => $activeYear?->name ?? 'Belum diatur',
                'active_semester' => $activeSemester?->name ?? 'Aktif',
                'total_classes' => SchoolClass::count(),
                'total_rooms' => Room::count(),
            ],
            'letters' => [
                'incoming_total' => IncomingLetter::count(),
                'official_total' => OfficialLetter::count(),
                'pending_disposition' => IncomingLetter::where('status', 'baru')->count(),
            ],
            'parents' => [
                'total_parent_accounts' => User::role('Orang Tua')->count(),
                'pending_student_leaves' => StudentLeave::where('status', 'pending')->count(),
                'parent_inquiries' => TrialClass::where('status', 'inquiry')->count(),
            ],
            'pending_employee_leaves' => $pendingEmployeeLeaves,
            'pending_student_leaves' => $pendingStudentLeaves,
            'recent_incoming_letters' => $recentIncomingLetters,
            'pending_admissions' => $pendingAdmissions,
            'trial_class_options' => [
                'grade_levels' => GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']),
                'teachers' => Employee::where('is_active', true)->orderBy('name')->get(['id', 'name', 'nip']),
                'rooms' => Room::orderBy('name')->get(['id', 'name', 'code', 'type']),
            ],
        ];
    }

    private function getDynamicCashPockets(): array
    {
        return CashAccount::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'type', 'bank_name', 'account_number', 'entity_scope', 'current_balance'])
            ->map(fn ($acc) => [
                'id' => $acc->id,
                'name' => $acc->name,
                'type' => $acc->type,
                'bank_name' => $acc->bank_name,
                'account_number' => $acc->account_number,
                'entity_scope' => $acc->entity_scope ?? 'yayasan',
                'current_balance' => (float) $acc->current_balance,
            ])
            ->values()
            ->all();
    }

    /**
     * Dasbor untuk peran Tata Kelola Non-Keuangan:
     * Berfokus pada alur Masa Persiapan (Trial Class -> Persiapan Pembelajaran) hingga Pembelajaran berjalan.
     */
    protected function getNonFinanceGovDashboardData(string $today): array
    {
        $activeYear = AcademicYear::where('is_active', true)->first();
        $activeSemester = Semester::where('is_active', true)->first();

        $recentTrialClasses = TrialClass::with(['assignedTeacher:id,name', 'room:id,name'])
            ->latest('id')
            ->limit(6)
            ->get(['id', 'registration_number', 'student_name', 'status', 'scheduled_date', 'assigned_teacher_id', 'room_id'])
            ->map(fn ($tc) => [
                'id' => $tc->id,
                'registration_number' => $tc->registration_number,
                'student_name' => $tc->student_name,
                'status' => $tc->status,
                'scheduled_date' => $tc->scheduled_date?->format('Y-m-d'),
                'teacher_name' => $tc->assignedTeacher?->name,
                'room_name' => $tc->room?->name,
            ])
            ->values()
            ->all();

        $totalActiveStudents = Student::where('status', 'aktif')->count();
        $unassignedStudents = Student::where('status', 'aktif')->whereNull('current_class_id')->count();
        $totalClasses = SchoolClass::when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))->count();
        $classesWithHomeroom = SchoolClass::when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->whereNotNull('homeroom_teacher_id')
            ->count();

        $recentSchedules = Schedule::with(['schoolClass:id,name', 'subject:id,name', 'employee:id,name'])
            ->where('is_active', true)
            ->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))
            ->latest('id')
            ->limit(6)
            ->get()
            ->map(fn ($s) => [
                'id' => $s->id,
                'class_name' => $s->schoolClass?->name ?? '-',
                'subject_name' => $s->subject?->name ?? '-',
                'teacher_name' => $s->employee?->name ?? '-',
                'day_of_week' => $s->day_of_week,
                'time' => substr($s->start_time, 0, 5) . ' - ' . substr($s->end_time, 0, 5),
            ])
            ->values()
            ->all();

        return [
            'academic_year' => $activeYear?->name ?? '-',
            'semester' => $activeSemester?->name ?? '-',
            'trial_class' => [
                'inquiry_count' => TrialClass::where('status', 'inquiry')->count(),
                'scheduled_count' => TrialClass::where('status', 'terjadwal')->count(),
                'completed_count' => TrialClass::where('status', 'selesai')->count(),
                'awaiting_conversion_count' => TrialClassOffer::whereNull('converted_student_id')->count(),
                'recent_items' => $recentTrialClasses,
            ],
            'persiapan_pembelajaran' => [
                'active_teachers' => Employee::where('is_active', true)->whereIn('type', ['guru', 'kepala_sekolah', 'konselor_bk'])->count(),
                'total_classes' => $totalClasses,
                'classes_with_homeroom' => $classesWithHomeroom,
                'total_active_students' => $totalActiveStudents,
                'unassigned_students' => $unassignedStudents,
                'total_rooms' => Room::where('is_active', true)->count(),
            ],
            'pembelajaran' => [
                'total_schedules' => Schedule::where('is_active', true)->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))->count(),
                'teachers_with_schedule' => Schedule::where('is_active', true)->when($activeYear, fn ($q) => $q->where('academic_year_id', $activeYear->id))->distinct('employee_id')->count('employee_id'),
                'active_clubs' => Extracurricular::where('is_active', true)->count(),
                'total_ekskul_members' => ExtracurricularMember::where('status', 'aktif')->count(),
                'students_present_today' => StudentAttendance::where('date', $today)->where('status', 'hadir')->count(),
                'recent_schedules' => $recentSchedules,
            ],
        ];
    }

    /**
     * Data dasbor khusus peran Tata Kelola Keuangan (Kas, Tagihan Siswa, Talangan Antar Akun, dan Pengaturan Keuangan).
     *
     * @return array<string, mixed>
     */
    private function getFinanceGovDashboardData(string $today, string $startOfMonth): array
    {
        $activeYear = AcademicYear::where('is_active', true)->first();

        $totalCashBalance = (float) CashAccount::where('is_active', true)->sum('current_balance');
        $cashInMonth = (float) CashTransaction::where('type', 'in')
            ->where('source_type', '!=', 'account_transfer')
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->sum('amount');
        $cashOutMonth = (float) CashTransaction::where('type', 'out')
            ->where('source_type', '!=', 'account_transfer')
            ->whereBetween('transaction_date', [$startOfMonth, $today])
            ->sum('amount');

        $unpaidInvoicesQuery = StudentInvoice::whereIn('status', ['belum_bayar', 'sebagian', 'terlambat']);
        $unpaidInvoicesTotal = (float) (clone $unpaidInvoicesQuery)
            ->selectRaw('COALESCE(SUM(total_amount - paid_amount), 0) as total')
            ->value('total');
        $unpaidInvoicesCount = (clone $unpaidInvoicesQuery)->count();

        $unpaidLoans = InterAccountLoan::with(['creditorAccount:id,name', 'debtorAccount:id,name', 'expenseCategory:id,name'])
            ->whereIn('status', ['unpaid', 'partial'])
            ->latest('loan_date')
            ->latest('id')
            ->get();

        $receivablesByAccount = [];
        $payablesByAccount = [];
        $unpaidLoansTotal = 0.0;
        foreach ($unpaidLoans as $loan) {
            $rem = max(0, (float) $loan->amount - (float) $loan->paid_amount);
            $unpaidLoansTotal += $rem;
            $receivablesByAccount[(int) $loan->creditor_cash_account_id] =
                ($receivablesByAccount[(int) $loan->creditor_cash_account_id] ?? 0) + $rem;
            $payablesByAccount[(int) $loan->debtor_cash_account_id] =
                ($payablesByAccount[(int) $loan->debtor_cash_account_id] ?? 0) + $rem;
        }

        $cashAccounts = CashAccount::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'type', 'bank_name', 'account_number', 'current_balance'])
            ->map(fn ($acc) => [
                'id' => $acc->id,
                'name' => $acc->name,
                'type' => $acc->type,
                'bank_name' => $acc->bank_name,
                'account_number' => $acc->account_number,
                'current_balance' => (float) $acc->current_balance,
                'receivable_balance' => (float) ($receivablesByAccount[$acc->id] ?? 0),
                'payable_balance' => (float) ($payablesByAccount[$acc->id] ?? 0),
            ])
            ->values()
            ->all();

        $recentTransactions = CashTransaction::with(['cashAccount:id,name', 'incomeCategory:id,name', 'expenseCategory:id,name'])
            ->latest('transaction_date')
            ->latest('id')
            ->take(8)
            ->get()
            ->map(fn ($tx) => [
                'id' => $tx->id,
                'transaction_number' => $tx->transaction_number,
                'transaction_date' => $tx->transaction_date ? Carbon::parse($tx->transaction_date)->toDateString() : '-',
                'type' => $tx->type,
                'source_type' => $tx->source_type,
                'amount' => (float) $tx->amount,
                'description' => $tx->description,
                'cash_account_name' => $tx->cashAccount?->name ?? 'Kas',
                'category_name' => $tx->source_type === 'account_transfer'
                    ? 'Transfer Antar Akun'
                    : ($tx->type === 'in'
                        ? ($tx->incomeCategory?->name ?? strtoupper(str_replace('_', ' ', (string) $tx->source_type)))
                        : ($tx->expenseCategory?->name ?? 'Beban Operasional')),
            ])
            ->values()
            ->all();

        $recentInvoices = StudentInvoice::with('student:id,name,nis')
            ->whereIn('status', ['belum_bayar', 'sebagian', 'terlambat'])
            ->orderBy('due_date')
            ->take(6)
            ->get()
            ->map(fn ($inv) => [
                'id' => $inv->id,
                'invoice_number' => $inv->invoice_number,
                'student_name' => $inv->student?->name ?? '-',
                'title' => $inv->title,
                'total_amount' => (float) $inv->total_amount,
                'paid_amount' => (float) $inv->paid_amount,
                'remaining_amount' => max(0, (float) $inv->total_amount - (float) $inv->paid_amount),
                'due_date' => $inv->due_date ? Carbon::parse($inv->due_date)->toDateString() : null,
                'status' => $inv->status,
            ])
            ->values()
            ->all();

        return [
            'academic_year' => $activeYear?->name ?? '-',
            'summary' => [
                'total_cash_balance' => $totalCashBalance,
                'cash_in_month' => $cashInMonth,
                'cash_out_month' => $cashOutMonth,
                'net_month' => $cashInMonth - $cashOutMonth,
                'unpaid_invoices_total' => $unpaidInvoicesTotal,
                'unpaid_invoices_count' => $unpaidInvoicesCount,
                'unpaid_loans_total' => $unpaidLoansTotal,
                'unpaid_loans_count' => $unpaidLoans->count(),
            ],
            'cash_accounts' => $cashAccounts,
            'recent_transactions' => $recentTransactions,
            'unpaid_loans' => $unpaidLoans->take(6)->map(fn ($l) => [
                'id' => $l->id,
                'loan_number' => $l->loan_number,
                'loan_date' => $l->loan_date ? Carbon::parse($l->loan_date)->toDateString() : '-',
                'remaining_amount' => max(0, (float) $l->amount - (float) $l->paid_amount),
                'status' => $l->status,
                'creditor_name' => $l->creditorAccount?->name ?? '-',
                'debtor_name' => $l->debtorAccount?->name ?? '-',
                'category_name' => $l->expenseCategory?->name ?? 'Dana Talangan',
            ])->values()->all(),
            'recent_invoices' => $recentInvoices,
        ];
    }
}
