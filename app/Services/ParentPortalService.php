<?php

namespace App\Services;

use App\Models\CashAccount;
use App\Models\IndividualizedEducationPlan;
use App\Models\MentoringSession;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentFeeTariff;
use App\Models\StudentInvoice;
use App\Models\StudentPayment;
use App\Models\StudentPortfolio;
use App\Models\User;

class ParentPortalService
{
    /**
     * Mengambil daftar anak yang dapat diakses oleh user orang tua saat ini.
     */
    public function getAvailableStudents(User $user)
    {
        // 1. Jika user memiliki relasi anak terdaftar via parent_students
        $children = $user->children()
            ->with(['currentClass.academicYear'])
            ->get();

        if ($children->isNotEmpty()) {
            return $children;
        }

        // 2. Fallback khusus untuk Admin / Superadmin, atau mode simulasi saat tabel parent_students masih kosong
        if (
            $user->hasAnyRole(['Superadmin', 'Admin']) ||
            !\Illuminate\Support\Facades\DB::table('parent_students')->exists()
        ) {
            return Student::where('status', 'aktif')
                ->with(['currentClass.academicYear'])
                ->orderBy('name')
                ->limit(15)
                ->get();
        }

        return collect();
    }

    /**
     * Mengambil ringkasan komprehensif data perkembangan anak untuk Portal Dasbor Orang Tua.
     */
    public function getStudentOverview(Student $student): array
    {
        // 1. Biodata Siswa & Rombel
        $student->loadMissing(['currentClass.academicYear', 'currentClass.homeroomTeacher']);

        // 2. Rekap Absensi / Kehadiran
        $attendances = StudentAttendance::where('student_id', $student->id)
            ->latest('date')
            ->limit(30)
            ->get();

        $totalAttendance = $attendances->count();
        $presentCount = $attendances->where('status', 'hadir')->count();
        $sickCount = $attendances->where('status', 'sakit')->count();
        $permitCount = $attendances->where('status', 'izin')->count();
        $absentCount = $attendances->where('status', 'alpa')->count();

        $attendanceRate = $totalAttendance > 0
            ? round(($presentCount / $totalAttendance) * 100)
            : 100;

        // 3. Tugas & Nilai Akademik Terkini
        $submissions = $student->assignmentSubmissions()
            ->with('assignment.subject')
            ->latest('created_at')
            ->limit(8)
            ->get();

        $gradedSubmissions = $submissions->whereNotNull('score');
        $avgScore = $gradedSubmissions->isNotEmpty()
            ? round($gradedSubmissions->avg('score'), 1)
            : 0;

        // 4. Portofolio Karya Mandiri
        $portfolios = StudentPortfolio::where('student_id', $student->id)
            ->latest('id')
            ->limit(6)
            ->get();

        $approvedPortfoliosCount = StudentPortfolio::where('student_id', $student->id)
            ->where('status', 'tervalidasi')
            ->count();

        // 5. IEP (Individualized Education Plan - Khusus Homeschooling / Pendampingan)
        $activeIep = IndividualizedEducationPlan::where('student_id', $student->id)
            ->with('goals')
            ->withCount([
                'goals as total_goals_count',
                'goals as achieved_goals_count' => fn ($q) => $q->where('status', 'tercapai'),
            ])
            ->latest('id')
            ->first();

        $iepProgress = 0;
        if ($activeIep && $activeIep->total_goals_count > 0) {
            $iepProgress = round(($activeIep->achieved_goals_count / $activeIep->total_goals_count) * 100);
        }

        // 6. Sesi Mentoring 1-on-1 Mendatang
        $upcomingMentoring = MentoringSession::where('student_id', $student->id)
            ->where('session_date', '>=', now()->toDateString())
            ->with('mentor:id,name,email')
            ->orderBy('session_date')
            ->orderBy('start_time')
            ->limit(3)
            ->get();

        // 7. Status Keuangan & Tagihan SPP Terintegrasi
        $invoices = StudentInvoice::where('student_id', $student->id)
            ->with([
                'feeTariff.cashAccount',
                'feeTariff.incomeCategory',
                'academicYear:id,name',
            ])
            ->latest('invoice_date')
            ->limit(20)
            ->get();

        $todayStr = now()->toDateString();
        $unpaidStats = StudentInvoice::where('student_id', $student->id)
            ->where('status', '!=', 'lunas')
            ->where('status', '!=', 'batal')
            ->selectRaw('COALESCE(SUM(remaining_amount), 0) as total_arrears, SUM(CASE WHEN due_date < ? THEN 1 ELSE 0 END) as overdue_count', [$todayStr])
            ->first();

        $totalArrears = (float) ($unpaidStats->total_arrears ?? 0);
        $overdueCount = (int) ($unpaidStats->overdue_count ?? 0);

        // Riwayat Kuitansi Pembayaran Terakhir
        $recentPayments = StudentPayment::where('student_id', $student->id)
            ->with([
                'studentInvoice.feeTariff.cashAccount',
                'studentInvoice.academicYear:id,name',
                'recordedBy:id,name',
            ])
            ->latest('payment_date')
            ->latest('id')
            ->limit(15)
            ->get();

        // Data Tarif Khusus Siswa (misal beasiswa, keringanan, atau nominal kustom)
        $customTariffs = StudentFeeTariff::where('student_id', $student->id)
            ->with(['feeTariff.cashAccount'])
            ->get();

        // Rekening Kas / Bank Resmi Sekolah untuk Petunjuk Transfer Wali Murid
        $officialBankAccounts = CashAccount::where('is_active', true)
            ->where('type', 'bank')
            ->orderBy('name')
            ->get(['id', 'name', 'type', 'bank_name', 'account_number', 'account_holder']);

        // 8. Riwayat Pengajuan Izin & Surat Sakit
        $leaves = \App\Models\StudentLeave::where('student_id', $student->id)
            ->with(['approver:id,name'])
            ->latest('created_at')
            ->limit(10)
            ->get();

        // 9. Hierarki Pelaporan Progres Otomatis (Harian, Mingguan, Bulanan) dari Jurnal Mengajar & Evaluasi Suara
        $progressReports = app(TeachingJournalService::class)->getStudentProgressHierarchy($student->id);

        return [
            'student' => $student,
            'progress_reports' => $progressReports,
            'attendance' => [
                'rate' => $attendanceRate,
                'total_recorded' => $totalAttendance,
                'present' => $presentCount,
                'sick' => $sickCount,
                'permit' => $permitCount,
                'absent' => $absentCount,
                'recent_logs' => $attendances->take(7)->values(),
            ],
            'leaves' => $leaves,
            'academics' => [
                'average_score' => $avgScore,
                'submissions' => $submissions,
            ],
            'portfolios' => [
                'total_approved' => $approvedPortfoliosCount,
                'recent_items' => $portfolios,
            ],
            'iep' => [
                'active_plan' => $activeIep,
                'progress_rate' => $iepProgress,
            ],
            'mentoring' => [
                'upcoming' => $upcomingMentoring,
            ],
            'billing' => [
                'total_arrears' => (float) $totalArrears,
                'overdue_count' => $overdueCount,
                'invoices' => $invoices,
                'recent_payments' => $recentPayments,
                'official_bank_accounts' => $officialBankAccounts,
                'student_custom_tariffs' => $customTariffs,
            ],
        ];
    }
}
