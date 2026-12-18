<?php

namespace App\Http\Controllers;

use App\Http\Requests\DisbursePayrollRunRequest;
use App\Http\Requests\GeneratePayrollRunRequest;
use App\Http\Requests\SavePayrollConfigRequest;
use App\Http\Requests\SavePayrollSettingsRequest;
use App\Http\Requests\StoreCashAdvanceRequest;
use App\Http\Requests\UpdatePayrollSlipRequest;
use App\Models\EmployeeCashAdvance;
use App\Models\PayrollRun;
use App\Models\PayrollSlip;
use App\Services\PayrollService;
use App\Services\SettingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PayrollController extends Controller
{
    public function __construct(
        protected PayrollService $payrollService
    ) {}

    /**
     * Menampilkan dashboard Penggajian (untuk Admin/Bendahara) & Portal Slip Gaji Saya (untuk Guru/Staf).
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $canManage = $user && (
            $user->hasAnyRole(['Superadmin', 'Admin'])
            || $user->can('payments.record')
            || $user->can('staff.manage')
        );

        $myEmployee = $user?->employee;
        $mySlips = $myEmployee
            ? PayrollSlip::with(['payrollRun:id,period_code,month,year,status,paid_at'])
                ->where('employee_id', $myEmployee->id)
                ->whereIn('status', ['published', 'paid'])
                ->latest('id')
                ->get()
            : collect();

        if (!$canManage) {
            return Inertia::render('Payroll/Index', [
                'canManage' => false,
                'runs' => [],
                'activeRun' => null,
                'employees' => [],
                'cashAdvances' => [],
                'cashAccounts' => [],
                'expenseCategories' => [],
                'mySlips' => $mySlips,
                'stats' => [
                    'total_active_employees' => 0,
                    'configured_employees' => 0,
                    'active_cash_advance_total' => 0,
                    'latest_net_payroll' => 0,
                ],
            ]);
        }

        $selectedRunId = $request->filled('run_id') ? (int) $request->input('run_id') : null;
        $dashboardData = $this->payrollService->getPayrollDashboardData($selectedRunId);

        return Inertia::render('Payroll/Index', array_merge($dashboardData, [
            'canManage' => true,
            'mySlips' => $mySlips,
        ]));
    }

    /**
     * Menyimpan konfigurasi gaji pokok, honor sesi per jam, tunjangan & aturan potongan pegawai.
     */
    public function saveConfig(SavePayrollConfigRequest $request): RedirectResponse
    {
        $this->payrollService->saveEmployeeConfig($request->validated());

        return back()->with('success', 'Konfigurasi kompensasi pegawai berhasil disimpan.');
    }

    /**
     * Menyimpan pengaturan kas dan pos beban penggajian.
     */
    public function saveSettings(SavePayrollSettingsRequest $request): RedirectResponse
    {
        $this->payrollService->savePayrollSettings($request->validated());

        return back()->with('success', 'Pengaturan akun kas dan pos beban penggajian berhasil diperbarui.');
    }

    /**
     * Mencatat kasbon / pinjaman karyawan baru.
     */
    public function storeCashAdvance(StoreCashAdvanceRequest $request): RedirectResponse
    {
        $this->payrollService->storeCashAdvance($request->validated(), $request->user()?->id);

        return back()->with('success', 'Pinjaman / kasbon karyawan berhasil dicatat.');
    }

    /**
     * Membatalkan kasbon karyawan yang belum dipotong.
     */
    public function cancelCashAdvance(EmployeeCashAdvance $cashAdvance): RedirectResponse
    {
        $this->payrollService->cancelCashAdvance($cashAdvance);

        return back()->with('success', 'Data kasbon karyawan berhasil dibatalkan.');
    }

    /**
     * Generate atau hitung ulang periode penggajian bulanan secara otomatis.
     */
    public function generateRun(GeneratePayrollRunRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $run = $this->payrollService->generatePayrollRun(
            (int) $validated['month'],
            (int) $validated['year'],
            $request->user()?->id,
            $validated['notes'] ?? null
        );

        return redirect()->route('payroll.index', ['run_id' => $run->id])
            ->with('success', "Kalkulasi penggajian periode {$run->period_code} berhasil digenerate untuk {$run->total_employees} pegawai.");
    }

    /**
     * Memperbarui bonus performa, jam mengajar riil, atau potongan tambahan pada slip gaji.
     */
    public function updateSlip(UpdatePayrollSlipRequest $request, PayrollSlip $payrollSlip): RedirectResponse
    {
        $this->payrollService->updatePayrollSlip($payrollSlip, $request->validated());

        return back()->with('success', 'Rincian slip gaji berhasil diperbarui.');
    }

    /**
     * Menerbitkan seluruh slip gaji ke portal akun masing-masing guru & staf.
     */
    public function publishRun(PayrollRun $payrollRun): RedirectResponse
    {
        $this->payrollService->publishPayrollRun($payrollRun);

        return back()->with('success', 'Seluruh slip gaji pada periode ini telah diterbitkan ke portal guru & staf.');
    }

    /**
     * Mencairkan penggajian & menyerap beban penggajian otomatis ke Buku Besar Kas Pengeluaran.
     * Mendukung pencairan sebagian (pegawai terpilih) maupun pencairan serentak sekaligus.
     */
    public function disburseRun(DisbursePayrollRunRequest $request, PayrollRun $payrollRun): RedirectResponse
    {
        $run = $this->payrollService->disbursePayrollRun($payrollRun, $request->validated(), $request->user()?->id);

        $msg = $run->status === 'paid'
            ? 'Seluruh gaji pegawai pada periode ini berhasil dicairkan dan terserap ke Buku Besar Kas Pengeluaran.'
            : 'Pencairan gaji untuk pegawai terpilih berhasil diproses dan terserap ke Buku Besar Kas Pengeluaran.';

        return back()->with('success', $msg);
    }

    /**
     * Menampilkan Slip Gaji Digital siap cetak / PDF (dilengkapi proteksi IDOR).
     */
    public function showSlip(Request $request, PayrollSlip $payrollSlip, SettingService $settingService): Response
    {
        $user = $request->user();
        $canManage = $user && (
            $user->hasAnyRole(['Superadmin', 'Admin'])
            || $user->can('payments.record')
            || $user->can('staff.manage')
        );

        if (!$canManage) {
            $myEmployeeId = $user?->employee?->id;
            if (!$myEmployeeId || (int) $payrollSlip->employee_id !== (int) $myEmployeeId) {
                abort(403, 'Anda tidak memiliki akses untuk melihat slip gaji pegawai lain.');
            }

            if (!in_array($payrollSlip->status, ['published', 'paid'], true)) {
                abort(403, 'Slip gaji periode ini belum diterbitkan oleh bagian keuangan.');
            }
        }

        $payrollSlip->load(['payrollRun', 'employee']);

        return Inertia::render('Payroll/SlipShow', [
            'slip' => $payrollSlip,
            'schoolProfile' => [
                'name' => $settingService->get('school_name', 'Sekolah Terpadu Nusantara'),
                'address' => $settingService->get('school_address', 'Jl. Pendidikan Raya No. 1'),
                'phone' => $settingService->get('school_phone', '(021) 555-0199'),
                'email' => $settingService->get('school_email', 'info@sekolah.sch.id'),
                'principal_name' => $settingService->get('school_principal_name', 'Kepala Sekolah'),
            ],
        ]);
    }
}
