<?php

namespace App\Services;

use App\Models\CashTransaction;
use App\Models\StudentInvoice;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FinanceExportService
{
    public function __construct(
        protected FinancialReportService $reportService
    ) {}

    /**
     * Ekspor Rekap Tagihan & Tunggakan Siswa ke CSV.
     */
    public function exportInvoices(array $filters = []): StreamedResponse
    {
        $query = StudentInvoice::with(['student.currentClass', 'feeTariff.cashAccount', 'academicYear'])
            ->latest('invoice_date');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhereHas('student', function ($sq) use ($search) {
                        $sq->where('name', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%")
                            ->orWhere('nisn', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['status'])) {
            if ($filters['status'] === 'jatuh_tempo') {
                $query->whereNotIn('status', ['lunas', 'batal'])
                    ->where('due_date', '<', now()->toDateString());
            } else {
                $query->where('status', $filters['status']);
            }
        }

        if (!empty($filters['aging_bucket'])) {
            $today = now()->toDateString();
            $cutoff30 = now()->subDays(30)->toDateString();
            $cutoff60 = now()->subDays(60)->toDateString();

            $query->where('status', '!=', 'batal')
                ->where('status', '!=', 'lunas')
                ->where('remaining_amount', '>', 0);

            match ($filters['aging_bucket']) {
                'current' => $query->where('due_date', '>=', $today),
                'days_1_30' => $query->where('due_date', '<', $today)->where('due_date', '>=', $cutoff30),
                'days_31_60' => $query->where('due_date', '<', $cutoff30)->where('due_date', '>=', $cutoff60),
                'days_over_60' => $query->where('due_date', '<', $cutoff60),
                default => null,
            };
        }

        if (!empty($filters['fee_tariff_id'])) {
            $query->where('fee_tariff_id', $filters['fee_tariff_id']);
        }

        if (!empty($filters['period'])) {
            $query->where('period', $filters['period']);
        }

        if (!empty($filters['academic_year_id'])) {
            $query->where('academic_year_id', $filters['academic_year_id']);
        }

        if (!empty($filters['learning_type'])) {
            $query->whereHas('student', fn($sq) => $sq->where('learning_type', $filters['learning_type']));
        }

        if (!empty($filters['school_class_id'])) {
            $query->whereHas('student', fn($sq) => $sq->where('current_class_id', $filters['school_class_id']));
        }

        $dateField = ($filters['date_type'] ?? '') === 'invoice_date' ? 'invoice_date' : 'due_date';

        if (!empty($filters['start_date'])) {
            $query->whereDate($dateField, '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate($dateField, '<=', $filters['end_date']);
        }

        $headers = [
            'No',
            'Nomor Invoice',
            'NIS',
            'Nama Siswa',
            'Kelas / Rombel',
            'Jalur Belajar',
            'Pos Tarif',
            'Rekening Kas Penerima',
            'Judul Tagihan',
            'Periode',
            'Tanggal Terbit',
            'Jatuh Tempo',
            'Total Tagihan (Rp)',
            'Terbayar (Rp)',
            'Sisa Tunggakan (Rp)',
            'Status',
        ];

        $filename = 'rekap_tagihan_siswa_' . now()->format('Y-m-d_His') . '.csv';

        return new StreamedResponse(function () use ($query, $headers) {
            $handle = fopen('php://output', 'w');
            fputs($handle, "\xEF\xBB\xBF"); // UTF-8 BOM
            fputcsv($handle, $headers);

            $index = 1;
            $query->chunk(500, function ($invoices) use ($handle, &$index) {
                foreach ($invoices as $inv) {
                    $cashAccName = $inv->feeTariff?->cashAccount?->name
                        ? $inv->feeTariff->cashAccount->name . ' (' . $inv->feeTariff->cashAccount->account_number . ')'
                        : '-';

                    fputcsv($handle, [
                        $index++,
                        $inv->invoice_number,
                        $inv->student?->nis ?? '-',
                        $inv->student?->name ?? 'Siswa Terhapus',
                        $inv->student?->currentClass?->name ?? 'Tanpa Rombel',
                        strtoupper($inv->student?->learning_type ?? '-'),
                        $inv->feeTariff?->name ?? 'Tarif Manual',
                        $cashAccName,
                        $inv->title,
                        $inv->period ?? '-',
                        $inv->invoice_date,
                        $inv->due_date,
                        $inv->total_amount,
                        $inv->paid_amount,
                        $inv->remaining_amount,
                        strtoupper(str_replace('_', ' ', $inv->status)),
                    ]);
                }
            });

            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Cache-Control' => 'no-cache, no-store, must-revalidate',
            'Pragma' => 'no-cache',
            'Expires' => '0',
        ]);
    }

    /**
     * Ekspor Buku Kas Umum ke CSV.
     */
    public function exportCashBook(array $filters = []): StreamedResponse
    {
        $query = CashTransaction::with(['cashAccount', 'expenseCategory', 'incomeCategory', 'recordedBy'])
            ->latest('transaction_date')
            ->latest('id');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('transaction_number', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('recipient_or_payer', 'like', "%{$search}%")
                    ->orWhere('reference_number', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['cash_account_id'])) {
            $query->where('cash_account_id', $filters['cash_account_id']);
        }

        if (!empty($filters['expense_category_id'])) {
            $query->where('expense_category_id', $filters['expense_category_id']);
        }

        if (!empty($filters['income_category_id'])) {
            $query->where('income_category_id', $filters['income_category_id']);
        }

        if (!empty($filters['source_type'])) {
            $query->where('source_type', $filters['source_type']);
        }

        if (!empty($filters['start_date'])) {
            $query->whereDate('transaction_date', '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate('transaction_date', '<=', $filters['end_date']);
        }

        $headers = [
            'No',
            'Nomor Transaksi',
            'Tanggal',
            'Rekening Kas / Bank',
            'Tipe Mutasi',
            'Kategori Pos',
            'Sumber Transaksi',
            'Penerima / Pembayar',
            'Metode Pembayaran',
            'No. Referensi',
            'Deskripsi',
            'Kas Masuk (Rp)',
            'Kas Keluar (Rp)',
            'Dicatat Oleh',
        ];

        $filename = 'buku_kas_umum_' . now()->format('Y-m-d_His') . '.csv';

        return new StreamedResponse(function () use ($query, $headers) {
            $handle = fopen('php://output', 'w');
            fputs($handle, "\xEF\xBB\xBF");
            fputcsv($handle, $headers);

            $index = 1;
            $query->chunk(500, function ($transactions) use ($handle, &$index) {
                foreach ($transactions as $tx) {
                    $categoryName = '-';
                    if ($tx->type === 'out') {
                        $categoryName = $tx->expenseCategory ? "{$tx->expenseCategory->code} - {$tx->expenseCategory->name}" : 'Beban Umum';
                    } else {
                        $categoryName = $tx->incomeCategory ? "{$tx->incomeCategory->code} - {$tx->incomeCategory->name}" : 'Pemasukan Umum';
                    }

                    $masuk = $tx->type === 'in' ? $tx->amount : 0;
                    $keluar = $tx->type === 'out' ? $tx->amount : 0;

                    fputcsv($handle, [
                        $index++,
                        $tx->transaction_number,
                        $tx->transaction_date,
                        $tx->cashAccount?->name ?? 'Akun Terhapus',
                        $tx->type === 'in' ? 'KAS MASUK' : 'KAS KELUAR',
                        $categoryName,
                        strtoupper(str_replace('_', ' ', $tx->source_type)),
                        $tx->recipient_or_payer ?? '-',
                        strtoupper(str_replace('_', ' ', $tx->payment_method)),
                        $tx->reference_number ?? '-',
                        $tx->description,
                        $masuk,
                        $keluar,
                        $tx->recordedBy?->name ?? 'Sistem',
                    ]);
                }
            });

            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Cache-Control' => 'no-cache, no-store, must-revalidate',
            'Pragma' => 'no-cache',
            'Expires' => '0',
        ]);
    }

    /**
     * Ekspor Laporan Laba Rugi ke CSV.
     */
    public function exportIncomeStatement(string $startDate, string $endDate): StreamedResponse
    {
        $report = $this->reportService->getIncomeStatement($startDate, $endDate);
        $filename = "laporan_laba_rugi_{$startDate}_sampai_{$endDate}.csv";

        return new StreamedResponse(function () use ($report, $startDate, $endDate) {
            $handle = fopen('php://output', 'w');
            fputs($handle, "\xEF\xBB\xBF");

            fputcsv($handle, ['LAPORAN LABA RUGI / SURPLUS DEFISIT SEKOLAH']);
            fputcsv($handle, ["Periode: {$startDate} s/d {$endDate}"]);
            fputcsv($handle, []);

            // Bagian Pemasukan
            fputcsv($handle, ['I. PENDAPATAN & PENERIMAAN KAS', 'NOMINAL (RP)']);
            fputcsv($handle, ['Pembayaran Siswa (SPP & Biaya)', $report['revenue']['student_payments']]);
            foreach ($report['revenue']['by_tariff'] as $t) {
                fputcsv($handle, ["  - {$t['name']}", $t['total_amount']]);
            }
            fputcsv($handle, ['Penerimaan Kas Operasional Lain (BOS, Hibah, PPDB, dll)', $report['revenue']['other_income']]);
            foreach ($report['revenue']['by_source'] as $s) {
                fputcsv($handle, ["  - Sumber: {$s['source_type']}", $s['total_amount']]);
            }
            fputcsv($handle, ['TOTAL PENDAPATAN (A)', $report['revenue']['total_revenue']]);
            fputcsv($handle, []);

            // Bagian Pengeluaran
            fputcsv($handle, ['II. BEBAN & PENGELUARAN OPERASIONAL', 'NOMINAL (RP)', 'TRANSAKSI']);
            foreach ($report['expense']['by_category'] as $c) {
                fputcsv($handle, ["{$c['code']} - {$c['name']} ({$c['type']})", $c['total_amount'], $c['transaction_count']]);
            }
            fputcsv($handle, ['TOTAL BEBAN OPERASIONAL (B)', $report['expense']['total_expense']]);
            fputcsv($handle, []);

            // Hasil Bersih
            fputcsv($handle, [
                $report['is_profit'] ? 'SURPLUS BERSIH PERIODE (A - B)' : 'DEFISIT BERSIH PERIODE (A - B)',
                $report['net_profit_or_loss'],
            ]);

            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Cache-Control' => 'no-cache, no-store, must-revalidate',
            'Pragma' => 'no-cache',
            'Expires' => '0',
        ]);
    }
}
