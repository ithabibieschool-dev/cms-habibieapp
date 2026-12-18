<?php

namespace App\Http\Controllers;

use App\Http\Requests\GenerateBulkInvoiceRequest;
use App\Http\Requests\RecordPaymentRequest;
use App\Http\Requests\StoreStudentInvoiceRequest;
use App\Http\Requests\UpdateStudentInvoiceRequest;
use App\Models\StudentInvoice;
use App\Services\BillingPaymentService;
use App\Services\FinanceExportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class BillingPaymentController extends Controller
{
    public function __construct(
        protected BillingPaymentService $billingService
    ) {}

    /**
     * Menampilkan daftar tagihan, rekap tunggakan, dan log kuitansi pembayaran.
     */
    public function index(Request $request): Response
    {
        // Terbitkan otomatis tagihan bulanan yang sudah memasuki tanggal penagihan bulan ini
        $this->billingService->syncDueMonthlyInvoices();

        $filters = $request->only([
            'search',
            'status',
            'aging_bucket',
            'fee_tariff_id',
            'period',
            'learning_type',
            'school_class_id',
            'academic_year_id',
            'start_date',
            'end_date',
            'date_type',
        ]);

        return Inertia::render('Finance/Billing/Index', [
            'invoices' => $this->billingService->getInvoices($filters),
            'stats' => $this->billingService->getStats(),
            'recentPayments' => $this->billingService->getRecentPayments(20, $filters),
            'filters' => $filters,
            'formData' => $this->billingService->getFormData(),
        ]);
    }

    /**
     * Ekspor daftar tagihan & rekap tunggakan siswa ke file CSV.
     */
    public function export(Request $request, FinanceExportService $exportService): StreamedResponse
    {
        $filters = $request->only([
            'search',
            'status',
            'aging_bucket',
            'fee_tariff_id',
            'period',
            'learning_type',
            'school_class_id',
            'academic_year_id',
            'start_date',
            'end_date',
            'date_type',
        ]);

        return $exportService->exportInvoices($filters);
    }

    /**
     * Menyimpan invoice tagihan baru satuan.
     */
    public function store(StoreStudentInvoiceRequest $request): RedirectResponse
    {
        $this->authorize('create', StudentInvoice::class);

        $validated = $request->validated();

        if (!empty($validated['generate_until_end_of_year'])) {
            $count = $this->billingService->createMonthlySeriesUntilAcademicYearEnd($validated);
            $unitLabel = ($validated['billing_cycle'] ?? '') === 'tahunan' ? 'tahunan' : 'bulanan';

            return back()->with(
                'success',
                $count > 0
                    ? "Berhasil menerbitkan {$count} tagihan {$unitLabel} sesuai rentang periode."
                    : "Semua tagihan {$unitLabel} pada rentang periode tersebut sudah tersedia."
            );
        }

        $this->billingService->createInvoice($validated);

        return back()->with('success', 'Tagihan siswa berhasil diterbitkan.');
    }

    /**
     * Memperbarui invoice tagihan siswa yang belum dibayar.
     */
    public function update(UpdateStudentInvoiceRequest $request, StudentInvoice $studentInvoice): RedirectResponse
    {
        $this->authorize('update', $studentInvoice);

        $validated = $request->validated();

        try {
            $this->billingService->updateInvoice($studentInvoice, $validated);
            return back()->with('success', 'Data tagihan siswa berhasil diperbarui.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Generate tagihan secara massal (misal: SPP bulanan satu angkatan/jalur belajar).
     */
    public function generateBulk(GenerateBulkInvoiceRequest $request): RedirectResponse
    {
        $this->authorize('create', StudentInvoice::class);

        $count = $this->billingService->generateBulkInvoices($request->validated());

        return back()->with('success', "Berhasil menerbitkan {$count} tagihan siswa secara massal.");
    }

    /**
     * Mencatat penerimaan pembayaran untuk sebuah invoice.
     */
    public function recordPayment(RecordPaymentRequest $request, StudentInvoice $studentInvoice): RedirectResponse
    {
        $this->authorize('recordPayment', $studentInvoice);

        $this->billingService->recordPayment(
            $studentInvoice,
            $request->validated(),
            $request->user()?->id
        );

        return back()->with('success', 'Pembayaran berhasil dicatat dan kuitansi telah diterbitkan.');
    }

    /**
     * Menghapus tagihan yang belum memiliki pembayaran.
     */
    public function destroy(StudentInvoice $studentInvoice): RedirectResponse
    {
        $this->authorize('delete', $studentInvoice);

        try {
            $this->billingService->cancelInvoice($studentInvoice);
            return back()->with('success', 'Tagihan berhasil dihapus/dibatalkan.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Mengambil rincian rangkaian termin cicilan untuk sebuah invoice.
     */
    public function getInstallments(StudentInvoice $studentInvoice): \Illuminate\Http\JsonResponse
    {
        $this->authorize('view', $studentInvoice);

        $series = $this->billingService->getInstallmentSeries($studentInvoice);
        return response()->json($series);
    }
}
