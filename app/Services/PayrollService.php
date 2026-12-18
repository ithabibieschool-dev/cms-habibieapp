<?php

namespace App\Services;

use App\Models\CashAccount;
use App\Models\Employee;
use App\Models\EmployeeAttendance;
use App\Models\EmployeeCashAdvance;
use App\Models\EmployeePayrollConfig;
use App\Models\ExpenseCategory;
use App\Models\PayrollRun;
use App\Models\PayrollSlip;
use App\Models\Schedule;
use App\Models\TeachingJournal;
use App\Services\SettingService;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PayrollService
{
    public const MONTH_NAMES = [
        1 => 'Januari',
        2 => 'Februari',
        3 => 'Maret',
        4 => 'April',
        5 => 'Mei',
        6 => 'Juni',
        7 => 'Juli',
        8 => 'Agustus',
        9 => 'September',
        10 => 'Oktober',
        11 => 'November',
        12 => 'Desember',
    ];

    protected const DAY_MAP = [
        1 => 'senin',
        2 => 'selasa',
        3 => 'rabu',
        4 => 'kamis',
        5 => 'jumat',
        6 => 'sabtu',
        7 => 'minggu',
    ];

    public function __construct(
        protected CashTransactionService $cashTransactionService,
        protected SettingService $settingService
    ) {}

    /**
     * Mengambil data lengkap untuk halaman manajemen Payroll.
     */
    public function getPayrollDashboardData(?int $selectedRunId = null): array
    {
        $runs = PayrollRun::with(['cashAccount:id,name', 'expenseCategory:id,code,name', 'processor:id,name'])
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->get();

        $activeRun = $selectedRunId
            ? PayrollRun::with(['slips.employee:id,nip,name,type,employment_status', 'cashAccount', 'expenseCategory', 'cashTransaction'])->find($selectedRunId)
            : ($runs->first() ? PayrollRun::with(['slips.employee:id,nip,name,type,employment_status', 'cashAccount', 'expenseCategory', 'cashTransaction'])->find($runs->first()->id) : null);

        $employees = Employee::with(['payrollConfig'])
            ->where('is_active', true)
            ->orderBy('name')
            ->get();

        $cashAdvances = EmployeeCashAdvance::with(['employee:id,nip,name,type', 'approvedBy:id,name'])
            ->latest('advance_date')
            ->latest('id')
            ->limit(100)
            ->get();

        $cashAccounts = CashAccount::where('is_active', true)->orderBy('name')->get(['id', 'name', 'type', 'current_balance']);
        $expenseCategories = ExpenseCategory::where('is_active', true)
            ->orderByRaw("CASE WHEN type = 'gaji_honor' THEN 0 ELSE 1 END")
            ->orderBy('code')
            ->get(['id', 'code', 'name', 'type', 'default_cash_account_id']);

        // Ambil konfigurasi akun kas & pos beban khusus penggajian
        $savedCashAccountId = $this->settingService->get('payroll_cash_account_id');
        $savedExpenseCategoryId = $this->settingService->get('payroll_expense_category_id');

        $defaultExpenseCategory = $savedExpenseCategoryId
            ? $expenseCategories->firstWhere('id', (int) $savedExpenseCategoryId)
            : ($expenseCategories->firstWhere('type', 'gaji_honor') ?? $expenseCategories->first());

        $defaultCashAccountId = $savedCashAccountId
            ? (int) $savedCashAccountId
            : ($activeRun?->cash_account_id ?: ($defaultExpenseCategory?->default_cash_account_id ?: $cashAccounts->first()?->id));

        $payrollSettings = [
            'cash_account_id' => $defaultCashAccountId ? (int) $defaultCashAccountId : ($cashAccounts->first()?->id ?? null),
            'expense_category_id' => $defaultExpenseCategory?->id ?? ($expenseCategories->first()?->id ?? null),
        ];

        return [
            'runs' => $runs,
            'activeRun' => $activeRun,
            'employees' => $employees,
            'cashAdvances' => $cashAdvances,
            'cashAccounts' => $cashAccounts,
            'expenseCategories' => $expenseCategories,
            'payrollSettings' => $payrollSettings,
            'stats' => [
                'total_active_employees' => $employees->count(),
                'configured_employees' => $employees->filter(fn (Employee $e) => $e->payrollConfig !== null)->count(),
                'active_cash_advance_total' => (float) EmployeeCashAdvance::where('status', 'active')->sum('remaining_amount'),
                'latest_net_payroll' => $activeRun ? (float) $activeRun->total_net_amount : 0.0,
            ],
        ];
    }

    /**
     * Simpan atau perbarui konfigurasi kompensasi gaji & potongan seorang pegawai.
     */
    public function saveEmployeeConfig(array $data): EmployeePayrollConfig
    {
        return EmployeePayrollConfig::updateOrCreate(
            ['employee_id' => $data['employee_id']],
            [
                'base_salary' => (float) ($data['base_salary'] ?? 0),
                'teaching_rate_per_hour' => (float) ($data['teaching_rate_per_hour'] ?? 0),
                'transport_allowance' => (float) ($data['transport_allowance'] ?? 0),
                'meal_allowance' => (float) ($data['meal_allowance'] ?? 0),
                'position_allowance' => (float) ($data['position_allowance'] ?? 0),
                'other_allowance' => (float) ($data['other_allowance'] ?? 0),
                'late_deduction_per_day' => (float) ($data['late_deduction_per_day'] ?? 0),
                'absent_deduction_per_day' => (float) ($data['absent_deduction_per_day'] ?? 0),
                'bpjs_or_tax_deduction' => (float) ($data['bpjs_or_tax_deduction'] ?? 0),
                'bank_name' => $data['bank_name'] ?? null,
                'bank_account_number' => $data['bank_account_number'] ?? null,
                'bank_account_holder' => $data['bank_account_holder'] ?? null,
            ]
        );
    }

    /**
     * Mencatat pinjaman / kasbon karyawan baru.
     */
    public function storeCashAdvance(array $data, ?int $userId = null): EmployeeCashAdvance
    {
        return DB::transaction(function () use ($data, $userId) {
            $amount = (float) $data['amount'];
            $monthlyDeduction = (float) $data['monthly_deduction'];

            $advance = EmployeeCashAdvance::create([
                'employee_id' => $data['employee_id'],
                'advance_date' => $data['advance_date'],
                'amount' => $amount,
                'remaining_amount' => $amount,
                'monthly_deduction' => min($amount, $monthlyDeduction),
                'status' => 'active',
                'notes' => $data['notes'] ?? null,
                'approved_by' => $userId,
            ]);

            $cashAccountId = $data['cash_account_id']
                ?? $this->settingService->get('payroll_cash_account_id')
                ?? CashAccount::where('is_active', true)->value('id');

            if ($cashAccountId) {
                $expenseCategoryId = $this->settingService->get('payroll_expense_category_id');
                $advance->loadMissing('employee:id,name');

                app(CashTransactionService::class)->recordTransaction([
                    'cash_account_id' => (int) $cashAccountId,
                    'type' => 'out',
                    'expense_category_id' => $expenseCategoryId ? (int) $expenseCategoryId : null,
                    'source_type' => 'payroll',
                    'transaction_date' => $data['advance_date'],
                    'amount' => $amount,
                    'payment_method' => $data['payment_method'] ?? 'transfer_bank',
                    'recipient_or_payer' => $advance->employee?->name ?? 'Pegawai',
                    'reference_number' => 'KASBON-' . $advance->id,
                    'description' => 'Pencairan Kasbon Pegawai: ' . ($advance->employee?->name ?? 'Pegawai'),
                ], $userId);
            }

            return $advance;
        });
    }

    /**
     * Membatalkan kasbon karyawan dan mengembalikan transaksi kas keluar jika ada.
     */
    public function cancelCashAdvance(EmployeeCashAdvance $cashAdvance): void
    {
        DB::transaction(function () use ($cashAdvance) {
            $lockedAdvance = EmployeeCashAdvance::lockForUpdate()->findOrFail($cashAdvance->id);
            if ($lockedAdvance->status === 'cancelled') {
                return;
            }

            $cashTx = CashTransaction::where('source_type', 'payroll')
                ->where('reference_number', 'KASBON-' . $lockedAdvance->id)
                ->first();

            if ($cashTx) {
                app(CashTransactionService::class)->deleteTransaction($cashTx);
            }

            $lockedAdvance->update(['status' => 'cancelled']);
        });
    }

    /**
     * Generate atau hitung ulang periode penggajian bulanan secara otomatis (tanpa N+1).
     */
    public function generatePayrollRun(int $month, int $year, ?int $userId = null, ?string $notes = null): PayrollRun
    {
        return DB::transaction(function () use ($month, $year, $userId, $notes) {
            $existingRun = PayrollRun::where('month', $month)->where('year', $year)->lockForUpdate()->first();
            if ($existingRun && $existingRun->status === 'paid') {
                throw ValidationException::withMessages([
                    'month' => 'Periode penggajian bulan ini sudah dicairkan (Paid) dan terkunci.',
                ]);
            }

            $startDate = Carbon::createFromDate($year, $month, 1)->startOfMonth()->toDateString();
            $endDate = Carbon::createFromDate($year, $month, 1)->endOfMonth()->toDateString();
            $periodCode = sprintf('PAY-%04d-%02d', $year, $month);

            $defaultCashAccountId = (int) $this->settingService->get('payroll_cash_account_id')
                ?: (ExpenseCategory::where('type', 'gaji_honor')->first()?->default_cash_account_id ?: CashAccount::where('is_active', true)->first()?->id);
            $defaultExpenseCategoryId = (int) $this->settingService->get('payroll_expense_category_id')
                ?: (ExpenseCategory::where('type', 'gaji_honor')->first()?->id ?: null);

            $run = PayrollRun::updateOrCreate(
                ['month' => $month, 'year' => $year],
                [
                    'period_code' => $periodCode,
                    'period_start_date' => $startDate,
                    'period_end_date' => $endDate,
                    'status' => $existingRun ? $existingRun->status : 'draft',
                    'cash_account_id' => $existingRun?->cash_account_id ?? $defaultCashAccountId,
                    'expense_category_id' => $existingRun?->expense_category_id ?? $defaultExpenseCategoryId,
                    'processed_by' => $userId,
                    'notes' => $notes ?? $existingRun?->notes,
                ]
            );

            $employees = Employee::with(['payrollConfig', 'homeroomClass:id,homeroom_teacher_id,name'])
                ->where('is_active', true)
                ->orderBy('id')
                ->get();

            $employeeIds = $employees->pluck('id')->all();

            // 1. Pre-load seluruh presensi pegawai pada periode ini dalam 1 query
            $attendancesByEmployee = EmployeeAttendance::whereIn('employee_id', $employeeIds)
                ->whereBetween('date', [$startDate, $endDate])
                ->get(['employee_id', 'date', 'status'])
                ->groupBy('employee_id');

            // 2. Pre-load seluruh jadwal mengajar aktif dalam 1 query
            $schedulesByEmployee = Schedule::whereIn('employee_id', $employeeIds)
                ->where('is_active', true)
                ->get(['employee_id', 'day_of_week', 'start_time', 'end_time'])
                ->groupBy('employee_id');

            // 3. Pre-load seluruh kasbon aktif dalam 1 query
            $advancesByEmployee = EmployeeCashAdvance::whereIn('employee_id', $employeeIds)
                ->where('status', 'active')
                ->where('remaining_amount', '>', 0)
                ->get(['id', 'employee_id', 'remaining_amount', 'monthly_deduction'])
                ->groupBy('employee_id');

            // 4. Pre-load akumulasi jam riil dari Jurnal Mengajar KBM (teaching_journals) dalam 1 query
            $journalHoursByEmployee = TeachingJournal::whereIn('employee_id', $employeeIds)
                ->whereBetween('journal_date', [$startDate, $endDate])
                ->selectRaw('employee_id, COALESCE(SUM(duration_hours), 0) as total_hours')
                ->groupBy('employee_id')
                ->pluck('total_hours', 'employee_id');

            // Pre-load slip lama jika re-generate untuk mempertahankan bonus_notes / performance_bonus manual
            $existingSlipsByEmployee = PayrollSlip::where('payroll_run_id', $run->id)
                ->get()
                ->keyBy('employee_id');

            $totalGross = 0.0;
            $totalDeduction = 0.0;
            $totalNet = 0.0;
            $seq = 1;

            foreach ($employees as $employee) {
                /** @var EmployeePayrollConfig|null $config */
                $config = $employee->payrollConfig;
                $empAttendances = $attendancesByEmployee->get($employee->id, collect());
                $empSchedules = $schedulesByEmployee->get($employee->id, collect());
                $empAdvances = $advancesByEmployee->get($employee->id, collect());
                $existingSlip = $existingSlipsByEmployee->get($employee->id);

                // Jika slip pegawai ini sudah dicairkan (status === 'paid'), pertahankan tanpa menimpa
                if ($existingSlip && $existingSlip->status === 'paid') {
                    $totalGross += (float) $existingSlip->gross_amount;
                    $totalDeduction += (float) $existingSlip->total_deduction;
                    $totalNet += (float) $existingSlip->net_amount;
                    $seq++;
                    continue;
                }

                // Hitung durasi jam mengajar per hari dalam seminggu dari jadwal aktif
                $hoursByDay = [];
                foreach ($empSchedules as $sched) {
                    $dayKey = strtolower((string) $sched->day_of_week);
                    $durationHours = $this->calculateScheduleDurationHours($sched->start_time, $sched->end_time);
                    $hoursByDay[$dayKey] = ($hoursByDay[$dayKey] ?? 0.0) + $durationHours;
                }

                $presentDays = 0;
                $lateDays = 0;
                $absentDays = 0;
                $leaveDays = 0;
                $realizedTeachingHours = 0.0;

                foreach ($empAttendances as $att) {
                    $status = strtolower((string) $att->status);
                    if ($status === 'hadir') {
                        $presentDays++;
                    } elseif ($status === 'terlambat') {
                        $lateDays++;
                    } elseif ($status === 'alpa') {
                        $absentDays++;
                    } elseif (in_array($status, ['izin', 'sakit', 'cuti', 'dinas_luar'], true)) {
                        $leaveDays++;
                    }

                    // Jika guru hadir atau terlambat pada hari tersebut, tambahkan jam jadwal hari itu
                    if (in_array($status, ['hadir', 'terlambat'], true)) {
                        $dayOfWeekIso = Carbon::parse($att->date)->dayOfWeekIso;
                        $dayName = self::DAY_MAP[$dayOfWeekIso] ?? '';
                        $realizedTeachingHours += (float) ($hoursByDay[$dayName] ?? 0.0);
                    }
                }

                // Jika belum ada log presensi sama sekali pada periode ini namun punya jadwal aktif,
                // gunakan estimasi 4 minggu efektif x total jam mingguan
                if ($empAttendances->isEmpty() && !empty($hoursByDay)) {
                    $realizedTeachingHours = array_sum($hoursByDay) * 4;
                }

                // Prioritaskan data jam mengajar riil dari Jurnal KBM (teaching_journals) apabila tercatat pada periode ini
                $journalHours = (float) ($journalHoursByEmployee[$employee->id] ?? 0.0);
                if ($journalHours > 0) {
                    $realizedTeachingHours = $journalHours;
                }

                $baseSalary = (float) ($config?->base_salary ?? 0);
                $teachingRate = (float) ($config?->teaching_rate_per_hour ?? 0);
                $teachingHonor = round($realizedTeachingHours * $teachingRate, 2);
                $transportAllowance = (float) ($config?->transport_allowance ?? 0);
                $mealAllowance = (float) ($config?->meal_allowance ?? 0);
                $positionAllowance = (float) ($config?->position_allowance ?? 0);
                $otherAllowance = (float) ($config?->other_allowance ?? 0);
                $performanceBonus = (float) ($existingSlip?->performance_bonus ?? 0);

                $grossAmount = $baseSalary
                    + $teachingHonor
                    + $transportAllowance
                    + $mealAllowance
                    + $positionAllowance
                    + $otherAllowance
                    + $performanceBonus;

                $lateDeduction = round($lateDays * (float) ($config?->late_deduction_per_day ?? 0), 2);
                $absentDeduction = round($absentDays * (float) ($config?->absent_deduction_per_day ?? 0), 2);

                $cashAdvanceDeduction = 0.0;
                foreach ($empAdvances as $advance) {
                    $cashAdvanceDeduction += min((float) $advance->remaining_amount, (float) $advance->monthly_deduction);
                }
                $cashAdvanceDeduction = round($cashAdvanceDeduction, 2);

                $bpjsOrTaxDeduction = (float) ($config?->bpjs_or_tax_deduction ?? 0);
                $otherDeduction = (float) ($existingSlip?->other_deduction ?? 0);

                $totalSlipDeduction = $lateDeduction
                    + $absentDeduction
                    + $cashAdvanceDeduction
                    + $bpjsOrTaxDeduction
                    + $otherDeduction;

                $netAmount = max(0.0, $grossAmount - $totalSlipDeduction);

                $slipNumber = $existingSlip?->slip_number
                    ?? sprintf('SLIP-%04d%02d-%04d', $year, $month, $seq);

                PayrollSlip::updateOrCreate(
                    [
                        'payroll_run_id' => $run->id,
                        'employee_id' => $employee->id,
                    ],
                    [
                        'slip_number' => $slipNumber,
                        'present_days' => $presentDays,
                        'late_days' => $lateDays,
                        'absent_days' => $absentDays,
                        'leave_days' => $leaveDays,
                        'teaching_hours' => round($realizedTeachingHours, 2),
                        'base_salary' => $baseSalary,
                        'teaching_rate_per_hour' => $teachingRate,
                        'teaching_honor_amount' => $teachingHonor,
                        'transport_allowance' => $transportAllowance,
                        'meal_allowance' => $mealAllowance,
                        'position_allowance' => $positionAllowance,
                        'other_allowance' => $otherAllowance,
                        'performance_bonus' => $performanceBonus,
                        'bonus_notes' => $existingSlip?->bonus_notes,
                        'gross_amount' => $grossAmount,
                        'late_deduction' => $lateDeduction,
                        'absent_deduction' => $absentDeduction,
                        'cash_advance_deduction' => $cashAdvanceDeduction,
                        'bpjs_or_tax_deduction' => $bpjsOrTaxDeduction,
                        'other_deduction' => $otherDeduction,
                        'deduction_notes' => $existingSlip?->deduction_notes,
                        'total_deduction' => $totalSlipDeduction,
                        'net_amount' => $netAmount,
                        'employee_snapshot' => [
                            'name' => $employee->name,
                            'nip' => $employee->nip,
                            'type' => $employee->type,
                            'employment_status' => $employee->employment_status,
                            'homeroom_class' => $employee->homeroomClass?->name,
                            'bank_name' => $config?->bank_name,
                            'bank_account_number' => $config?->bank_account_number,
                            'bank_account_holder' => $config?->bank_account_holder,
                        ],
                        'status' => $run->status,
                    ]
                );

                $totalGross += $grossAmount;
                $totalDeduction += $totalSlipDeduction;
                $totalNet += $netAmount;
                $seq++;
            }

            $run->update([
                'total_employees' => $employees->count(),
                'total_gross_amount' => round($totalGross, 2),
                'total_deduction_amount' => round($totalDeduction, 2),
                'total_net_amount' => round($totalNet, 2),
            ]);

            return $run->fresh(['slips']);
        });
    }

    /**
     * Memperbarui komponen variabel pada slip gaji (bonus performa, jam mengajar, potongan lain).
     */
    public function updatePayrollSlip(PayrollSlip $slip, array $data): PayrollSlip
    {
        return DB::transaction(function () use ($slip, $data) {
            $run = PayrollRun::lockForUpdate()->findOrFail($slip->payroll_run_id);
            if ($run->status === 'paid') {
                throw ValidationException::withMessages([
                    'slip' => 'Slip gaji yang sudah dicairkan (Paid) tidak dapat diubah.',
                ]);
            }

            $teachingHours = isset($data['teaching_hours'])
                ? (float) $data['teaching_hours']
                : (float) $slip->teaching_hours;

            $teachingHonor = round($teachingHours * (float) $slip->teaching_rate_per_hour, 2);
            $performanceBonus = (float) ($data['performance_bonus'] ?? $slip->performance_bonus);
            $otherDeduction = (float) ($data['other_deduction'] ?? $slip->other_deduction);

            $grossAmount = (float) $slip->base_salary
                + $teachingHonor
                + (float) $slip->transport_allowance
                + (float) $slip->meal_allowance
                + (float) $slip->position_allowance
                + (float) $slip->other_allowance
                + $performanceBonus;

            $totalDeduction = (float) $slip->late_deduction
                + (float) $slip->absent_deduction
                + (float) $slip->cash_advance_deduction
                + (float) $slip->bpjs_or_tax_deduction
                + $otherDeduction;

            $netAmount = max(0.0, $grossAmount - $totalDeduction);

            $slip->update([
                'teaching_hours' => $teachingHours,
                'teaching_honor_amount' => $teachingHonor,
                'performance_bonus' => $performanceBonus,
                'bonus_notes' => $data['bonus_notes'] ?? $slip->bonus_notes,
                'gross_amount' => round($grossAmount, 2),
                'other_deduction' => $otherDeduction,
                'deduction_notes' => $data['deduction_notes'] ?? $slip->deduction_notes,
                'total_deduction' => round($totalDeduction, 2),
                'net_amount' => round($netAmount, 2),
            ]);

            $this->recalculateRunTotals($run);

            return $slip->fresh();
        });
    }

    /**
     * Terbitkan seluruh slip gaji pada periode ini ke portal guru & staf.
     */
    public function publishPayrollRun(PayrollRun $run): PayrollRun
    {
        return DB::transaction(function () use ($run) {
            $lockedRun = PayrollRun::lockForUpdate()->findOrFail($run->id);
            if ($lockedRun->status === 'draft') {
                $lockedRun->update(['status' => 'published']);
                $lockedRun->slips()->update(['status' => 'published']);
            }

            return $lockedRun->fresh();
        });
    }

    /**
     * Mencairkan penggajian & menyerap otomatis beban gaji ke Buku Besar Kas Pengeluaran.
     * Mendukung pencairan sebagian (pegawai terpilih) maupun pencairan serentak sekaligus.
     */
    public function disbursePayrollRun(PayrollRun $run, array $data, ?int $userId = null): PayrollRun
    {
        return DB::transaction(function () use ($run, $data, $userId) {
            $lockedRun = PayrollRun::with(['slips.employee'])->lockForUpdate()->findOrFail($run->id);

            if ($lockedRun->status === 'paid') {
                throw ValidationException::withMessages([
                    'payroll_run' => 'Periode penggajian ini sudah selesai dicairkan seluruhnya ke Buku Kas.',
                ]);
            }

            // Tentukan slip gaji mana saja yang akan dicairkan pada transaksi ini
            $selectedIds = !empty($data['slip_ids']) && is_array($data['slip_ids'])
                ? array_map('intval', $data['slip_ids'])
                : null;

            $slipsToDisburse = $lockedRun->slips->filter(function ($slip) use ($selectedIds) {
                if ($slip->status === 'paid') {
                    return false;
                }
                return $selectedIds === null || in_array($slip->id, $selectedIds, true);
            });

            if ($slipsToDisburse->isEmpty()) {
                throw ValidationException::withMessages([
                    'payroll_run' => 'Tidak ada slip gaji belum cair yang terpilih untuk dicairkan.',
                ]);
            }

            // Tentukan rekening kas sumber pencairan (otomatis dari konfigurasi jika tidak dikirim)
            $cashAccountId = !empty($data['cash_account_id']) ? (int) $data['cash_account_id'] : null;
            if (!$cashAccountId) {
                $cashAccountId = $lockedRun->cash_account_id
                    ?? ((int) $this->settingService->get('payroll_cash_account_id') ?: null)
                    ?? ExpenseCategory::where('type', 'gaji_honor')->first()?->default_cash_account_id
                    ?? CashAccount::where('is_active', true)->first()?->id;
            }

            // Pastikan kategori pengeluaran bertipe gaji_honor tersedia
            $expenseCategoryId = !empty($data['expense_category_id']) ? (int) $data['expense_category_id'] : null;
            if (!$expenseCategoryId) {
                $expenseCategoryId = $lockedRun->expense_category_id
                    ?? ((int) $this->settingService->get('payroll_expense_category_id') ?: null)
                    ?? ExpenseCategory::where('type', 'gaji_honor')->first()?->id
                    ?? ExpenseCategory::firstOrCreate(
                        ['code' => 'EXP-GAJI'],
                        [
                            'name' => 'Beban Gaji & Honor Pendidik/Staf',
                            'type' => 'gaji_honor',
                            'default_cash_account_id' => $cashAccountId,
                            'is_active' => true,
                        ]
                    )->id;
            }

            // 1. Potong saldo kasbon aktif HANYA untuk pegawai yang slipnya dicairkan saat ini
            foreach ($slipsToDisburse as $slip) {
                $remainingToDeduct = (float) $slip->cash_advance_deduction;
                if ($remainingToDeduct <= 0) {
                    continue;
                }

                $activeAdvances = EmployeeCashAdvance::where('employee_id', $slip->employee_id)
                    ->where('status', 'active')
                    ->where('remaining_amount', '>', 0)
                    ->orderBy('advance_date')
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->get();

                foreach ($activeAdvances as $advance) {
                    if ($remainingToDeduct <= 0) {
                        break;
                    }

                    $deducted = min((float) $advance->remaining_amount, $remainingToDeduct);
                    $newRemaining = round((float) $advance->remaining_amount - $deducted, 2);

                    $advance->update([
                        'remaining_amount' => $newRemaining,
                        'status' => $newRemaining <= 0 ? 'paid_off' : 'active',
                    ]);

                    $remainingToDeduct = round($remainingToDeduct - $deducted, 2);
                }
            }

            // 2. Hitung total dana bersih yang dicairkan pada batch ini
            $batchNetAmount = round((float) $slipsToDisburse->sum('net_amount'), 2);
            $batchCount = $slipsToDisburse->count();
            $monthName = self::MONTH_NAMES[$lockedRun->month] ?? (string) $lockedRun->month;
            $transaction = null;

            if ($batchNetAmount > 0) {
                if ($batchCount === 1) {
                    $firstEmp = $slipsToDisburse->first()->employee;
                    $recipient = "Gaji Pegawai: " . ($firstEmp?->name ?? 'Staf') . " ({$lockedRun->period_code})";
                    $description = "Pencairan gaji individu ({$firstEmp?->name}) periode {$monthName} {$lockedRun->year}";
                } elseif ($batchCount === $lockedRun->slips->count()) {
                    $recipient = "Kolektif Guru & Staf ({$lockedRun->period_code})";
                    $description = "Penyerapan beban penggajian otomatis periode {$monthName} {$lockedRun->year} ({$batchCount} pegawai)";
                } else {
                    $recipient = "Pencairan Gaji {$batchCount} Pegawai ({$lockedRun->period_code})";
                    $description = "Pencairan gaji bertahap ({$batchCount} pegawai) periode {$monthName} {$lockedRun->year}";
                }

                $transaction = $this->cashTransactionService->recordTransaction([
                    'cash_account_id' => $cashAccountId,
                    'type' => 'out',
                    'expense_category_id' => $expenseCategoryId,
                    'source_type' => 'payroll',
                    'transaction_date' => $data['transaction_date'] ?? Carbon::today()->toDateString(),
                    'amount' => $batchNetAmount,
                    'payment_method' => $data['payment_method'] ?? 'transfer_bank',
                    'recipient_or_payer' => $recipient,
                    'reference_number' => $lockedRun->period_code,
                    'description' => $description,
                ], $userId);
            }

            // 3. Tandai slip gaji terpilih sebagai Paid
            foreach ($slipsToDisburse as $slip) {
                $slip->update([
                    'status' => 'paid',
                    'cash_transaction_id' => $transaction?->id,
                    'paid_at' => Carbon::now(),
                ]);
            }

            // 4. Periksa apakah seluruh slip dalam periode penggajian ini sudah lunas
            $unpaidRemainingCount = PayrollSlip::where('payroll_run_id', $lockedRun->id)
                ->where('status', '!=', 'paid')
                ->count();

            $isAllPaid = ($unpaidRemainingCount === 0);

            $runUpdateData = [
                'cash_account_id' => $cashAccountId,
                'expense_category_id' => $expenseCategoryId,
                'processed_by' => $userId ?? $lockedRun->processed_by,
            ];

            if ($isAllPaid) {
                $runUpdateData['status'] = 'paid';
                $runUpdateData['paid_at'] = Carbon::now();
                $runUpdateData['cash_transaction_id'] = $transaction?->id ?? $lockedRun->cash_transaction_id;
            } else {
                if (!$lockedRun->cash_transaction_id) {
                    $runUpdateData['cash_transaction_id'] = $transaction?->id;
                }
            }

            $lockedRun->update($runUpdateData);

            return $lockedRun->fresh(['cashAccount', 'expenseCategory', 'cashTransaction', 'slips.employee']);
        });
    }

    /**
     * Menyimpan pengaturan kas dan pos beban khusus penggajian (Payroll Settings).
     */
    public function savePayrollSettings(array $data): array
    {
        return DB::transaction(function () use ($data) {
            $cashAccountId = (int) $data['cash_account_id'];
            $expenseCategoryId = (int) $data['expense_category_id'];

            // 1. Simpan di pengaturan sistem
            $this->settingService->set('payroll_cash_account_id', $cashAccountId, 'finance', 'integer');
            $this->settingService->set('payroll_expense_category_id', $expenseCategoryId, 'finance', 'integer');

            // 2. Kaitkan default cash account pada kategori pos beban yang dipilih
            ExpenseCategory::where('id', $expenseCategoryId)->update([
                'default_cash_account_id' => $cashAccountId,
            ]);

            // 3. Update periode penggajian yang belum lunas (draft / published)
            PayrollRun::where('status', '!=', 'paid')->update([
                'cash_account_id' => $cashAccountId,
                'expense_category_id' => $expenseCategoryId,
            ]);

            return [
                'cash_account_id' => $cashAccountId,
                'expense_category_id' => $expenseCategoryId,
            ];
        });
    }

    /**
     * Hitung ulang agregat total pada PayrollRun dari seluruh slip di dalamnya.
     */
    protected function recalculateRunTotals(PayrollRun $run): void
    {
        $aggregates = PayrollSlip::where('payroll_run_id', $run->id)
            ->selectRaw('COUNT(*) as total_employees, COALESCE(SUM(gross_amount), 0) as total_gross, COALESCE(SUM(total_deduction), 0) as total_deduction, COALESCE(SUM(net_amount), 0) as total_net')
            ->first();

        $run->update([
            'total_employees' => (int) ($aggregates->total_employees ?? 0),
            'total_gross_amount' => round((float) ($aggregates->total_gross ?? 0), 2),
            'total_deduction_amount' => round((float) ($aggregates->total_deduction ?? 0), 2),
            'total_net_amount' => round((float) ($aggregates->total_net ?? 0), 2),
        ]);
    }

    /**
     * Hitung durasi jam dari waktu mulai dan waktu selesai jadwal mengajar.
     */
    protected function calculateScheduleDurationHours(?string $startTime, ?string $endTime): float
    {
        if (!$startTime || !$endTime) {
            return 1.0;
        }

        try {
            $start = Carbon::parse($startTime);
            $end = Carbon::parse($endTime);
            $minutes = $start->diffInMinutes($end, false);

            return $minutes > 0 ? round($minutes / 60, 2) : 1.0;
        } catch (\Carbon\Exceptions\InvalidFormatException|\InvalidArgumentException) {
            return 1.0;
        }
    }
}
