<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\AdmissionFeeComponent;
use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\FeeTariff;
use App\Models\IncomeCategory;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentFeeTariff;
use App\Models\StudentInvoice;
use App\Models\StudentPayment;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class BillingPaymentService
{
    /**
     * Mengambil daftar invoice/tagihan dengan filter dan pagination.
     */
    public function getInvoices(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = StudentInvoice::with([
            'student.currentClass',
            'feeTariff.cashAccount',
            'admissionFeeComponent.cashAccount',
            'extracurricular:id,name,billing_type',
            'academicYear',
            'payments.recordedBy',
        ])->latest('id');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhereHas('student', function ($sq) use ($search) {
                        $sq->where('name', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['status'])) {
            if ($filters['status'] === 'jatuh_tempo') {
                $query->where('status', '!=', 'lunas')
                    ->where('status', '!=', 'batal')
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
            $learningType = $filters['learning_type'];
            $query->whereHas('student', function ($sq) use ($learningType) {
                $sq->where('learning_type', $learningType);
            });
        }

        if (!empty($filters['school_class_id'])) {
            $classId = $filters['school_class_id'];
            $query->whereHas('student', function ($sq) use ($classId) {
                $sq->where('current_class_id', $classId);
            });
        }

        $dateField = ($filters['date_type'] ?? '') === 'invoice_date' ? 'invoice_date' : 'due_date';

        if (!empty($filters['start_date'])) {
            $query->whereDate($dateField, '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate($dateField, '<=', $filters['end_date']);
        }

        $allMatching = $query->get();
        if ($allMatching->isEmpty()) {
            return new \Illuminate\Pagination\LengthAwarePaginator([], 0, $perPage, 1, [
                'path' => request()->url(),
                'query' => request()->query(),
            ]);
        }

        // Kelompokkan berdasarkan student + grup (cicilan/bulanan/satuan) agar 1 murid tidak terpotong antar halaman
        $groupedBuckets = [];
        foreach ($allMatching as $inv) {
            $key = $this->resolveInvoiceGroupKey($inv);
            if (!isset($groupedBuckets[$key])) {
                $groupedBuckets[$key] = [];
            }
            $groupedBuckets[$key][] = $inv;
        }

        $groupKeys = array_keys($groupedBuckets);
        $totalGroups = count($groupKeys);
        $currentPage = \Illuminate\Pagination\Paginator::resolveCurrentPage() ?: 1;
        $slicedKeys = array_slice($groupKeys, ($currentPage - 1) * $perPage, $perPage);

        $pageItems = collect();
        foreach ($slicedKeys as $key) {
            foreach ($groupedBuckets[$key] as $item) {
                $pageItems->push($item);
            }
        }

        return new \Illuminate\Pagination\LengthAwarePaginator(
            $pageItems,
            $totalGroups,
            $perPage,
            $currentPage,
            [
                'path' => request()->url(),
                'query' => request()->query(),
            ]
        );
    }

    /**
     * Menentukan kunci grup unik untuk pengelompokan tagihan cicilan & bulanan.
     */
    protected function resolveInvoiceGroupKey(StudentInvoice $invoice): string
    {
        $title = $invoice->title ?? '';
        $notes = $invoice->notes ?? '';
        $tariffCycle = $invoice->feeTariff?->billing_cycle;
        $compCycle = $invoice->admissionFeeComponent?->billing_cycle;

        $isInstallment = $tariffCycle === 'cicilan'
            || (bool) preg_match('/(cicilan|termin|angsuran|uang muka|\bdp\b)/i', $title)
            || (bool) preg_match('/invoice cicilan/i', $notes);

        if ($isInstallment) {
            if (preg_match('/TC-\d{6}-\d{4}/i', $notes, $m)) {
                return "student_{$invoice->student_id}_offer_{$m[0]}";
            }
            $base = trim((string) preg_replace('/\s*\([^)]*(cicilan|termin|angsuran|uang muka|\bdp\b)[^)]*\)/i', '', $title));
            return "student_{$invoice->student_id}_installment_" . strtolower($base ?: $title);
        }

        $isMonthly = $tariffCycle === 'bulanan'
            || $compCycle === 'bulanan'
            || $invoice->extracurricular?->billing_type === 'bulanan'
            || (!empty($invoice->period) && (bool) preg_match('/^\d{4}-\d{2}$/', $invoice->period))
            || (bool) preg_match('/\bspp\b|bulanan/i', $title);

        if ($isMonthly) {
            if ($invoice->fee_tariff_id) {
                return "student_{$invoice->student_id}_monthly_tariff_{$invoice->fee_tariff_id}";
            }
            if ($invoice->admission_fee_component_id) {
                return "student_{$invoice->student_id}_monthly_comp_{$invoice->admission_fee_component_id}";
            }
            if ($invoice->extracurricular_id) {
                return "student_{$invoice->student_id}_monthly_ekskul_{$invoice->extracurricular_id}";
            }
            $base = $this->extractMonthlyBaseTitle($title);
            return "student_{$invoice->student_id}_monthly_title_" . strtolower($base);
        }

        return "single_{$invoice->id}";
    }

    protected function extractMonthlyBaseTitle(string $title): string
    {
        $cleaned = preg_replace('/\s*[-–—]?\s*(?:periode|bulan)?\s*\(?20\d{2}-\d{2}\)?/i', '', $title);
        $cleaned = preg_replace('/\s*[-–—]?\s*(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+20\d{2}/i', '', (string) $cleaned);
        $cleaned = trim((string) $cleaned, " \t\n\r\0\x0B-–—");
        return $cleaned !== '' ? $cleaned : ($title ?: 'Tagihan Bulanan');
    }

    /**
     * Ringkasan statistik billing & piutang/tunggakan termasuk analisis umur piutang (Aging Receivables).
     */
    public function getStats(): array
    {
        $today = now()->toDateString();
        $cutoff30 = now()->subDays(30)->toDateString();
        $cutoff60 = now()->subDays(60)->toDateString();

        $aggregates = StudentInvoice::where('status', '!=', 'batal')
            ->selectRaw("
                COALESCE(SUM(total_amount), 0) as total_billed,
                COALESCE(SUM(paid_amount), 0) as total_paid,
                COALESCE(SUM(remaining_amount), 0) as total_unpaid,
                COALESCE(SUM(CASE WHEN status != 'lunas' AND due_date < ? THEN 1 ELSE 0 END), 0) as overdue_count
            ", [$today])
            ->first();

        $agingAggregates = StudentInvoice::where('status', '!=', 'batal')
            ->where('status', '!=', 'lunas')
            ->where('remaining_amount', '>', 0)
            ->selectRaw("
                COALESCE(SUM(CASE WHEN due_date >= ? THEN remaining_amount ELSE 0 END), 0) as current_amount,
                COALESCE(SUM(CASE WHEN due_date >= ? THEN 1 ELSE 0 END), 0) as current_count,
                COALESCE(SUM(CASE WHEN due_date < ? AND due_date >= ? THEN remaining_amount ELSE 0 END), 0) as days_30_amount,
                COALESCE(SUM(CASE WHEN due_date < ? AND due_date >= ? THEN 1 ELSE 0 END), 0) as days_30_count,
                COALESCE(SUM(CASE WHEN due_date < ? AND due_date >= ? THEN remaining_amount ELSE 0 END), 0) as days_60_amount,
                COALESCE(SUM(CASE WHEN due_date < ? AND due_date >= ? THEN 1 ELSE 0 END), 0) as days_60_count,
                COALESCE(SUM(CASE WHEN due_date < ? THEN remaining_amount ELSE 0 END), 0) as over_60_amount,
                COALESCE(SUM(CASE WHEN due_date < ? THEN 1 ELSE 0 END), 0) as over_60_count
            ", [
                $today, $today,
                $today, $cutoff30, $today, $cutoff30,
                $cutoff30, $cutoff60, $cutoff30, $cutoff60,
                $cutoff60, $cutoff60
            ])
            ->first();

        $totalBilled = (float) ($aggregates->total_billed ?? 0);
        $totalPaid = (float) ($aggregates->total_paid ?? 0);
        $totalUnpaid = (float) ($aggregates->total_unpaid ?? 0);
        $overdueCount = (int) ($aggregates->overdue_count ?? 0);

        $collectionRate = $totalBilled > 0
            ? round(($totalPaid / $totalBilled) * 100, 1)
            : 0;

        $currentAmount = (float) ($agingAggregates->current_amount ?? 0);
        $days30Amount = (float) ($agingAggregates->days_30_amount ?? 0);
        $days60Amount = (float) ($agingAggregates->days_60_amount ?? 0);
        $over60Amount = (float) ($agingAggregates->over_60_amount ?? 0);

        $aging = [
            'current' => [
                'amount' => $currentAmount,
                'count' => (int) ($agingAggregates->current_count ?? 0),
                'percentage' => $totalUnpaid > 0 ? round(($currentAmount / $totalUnpaid) * 100, 1) : 0,
            ],
            'days_1_30' => [
                'amount' => $days30Amount,
                'count' => (int) ($agingAggregates->days_30_count ?? 0),
                'percentage' => $totalUnpaid > 0 ? round(($days30Amount / $totalUnpaid) * 100, 1) : 0,
            ],
            'days_31_60' => [
                'amount' => $days60Amount,
                'count' => (int) ($agingAggregates->days_60_count ?? 0),
                'percentage' => $totalUnpaid > 0 ? round(($days60Amount / $totalUnpaid) * 100, 1) : 0,
            ],
            'days_over_60' => [
                'amount' => $over60Amount,
                'count' => (int) ($agingAggregates->over_60_count ?? 0),
                'percentage' => $totalUnpaid > 0 ? round(($over60Amount / $totalUnpaid) * 100, 1) : 0,
            ],
            'total_receivable' => $totalUnpaid,
        ];

        return [
            'total_billed' => $totalBilled,
            'total_paid' => $totalPaid,
            'total_unpaid' => $totalUnpaid,
            'overdue_count' => $overdueCount,
            'collection_rate' => $collectionRate,
            'aging' => $aging,
        ];
    }

    /**
     * Mengambil riwayat transaksi pembayaran terbaru (kuitansi).
     */
    public function getRecentPayments(int $limit = 20, array $filters = []): array
    {
        $query = StudentPayment::with(['student.currentClass', 'studentInvoice', 'recordedBy'])
            ->latest('payment_date')
            ->latest('id');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('payment_number', 'like', "%{$search}%")
                    ->orWhere('reference_number', 'like', "%{$search}%")
                    ->orWhereHas('student', function ($sq) use ($search) {
                        $sq->where('name', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['start_date'])) {
            $query->whereDate('payment_date', '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate('payment_date', '<=', $filters['end_date']);
        }

        return $query->limit($limit)
            ->get()
            ->toArray();
    }

    /**
     * Generate format nomor invoice berdasarkan template pengaturan sistem.
     */
    public function generateInvoiceNumber(string $date, ?int $studentId = null): string
    {
        $settingService = app(SettingService::class);
        $pattern = $settingService->get('finance_invoice_prefix', 'INV/{YEAR}{MONTH}/');
        $year = date('Y', strtotime($date));
        $month = date('m', strtotime($date));
        $rand = strtoupper(substr(uniqid(), -4));

        $prefix = str_replace(
            ['{YEAR}', '{MONTH}', '{Y}', '{M}'],
            [$year, $month, $year, $month],
            $pattern
        );

        if (!str_ends_with($prefix, '/') && !str_ends_with($prefix, '-')) {
            $prefix .= '-';
        }

        return $studentId ? "{$prefix}{$studentId}-{$rand}" : "{$prefix}{$rand}";
    }

    /**
     * Generate format nomor kuitansi pembayaran berdasarkan template pengaturan sistem.
     */
    public function generatePaymentNumber(string $date): string
    {
        $settingService = app(SettingService::class);
        $pattern = $settingService->get('finance_receipt_prefix', 'KWT/{YEAR}{MONTH}/');
        $year = date('Y', strtotime($date));
        $month = date('m', strtotime($date));
        $rand = strtoupper(substr(uniqid(), -4));

        $prefix = str_replace(
            ['{YEAR}', '{MONTH}', '{Y}', '{M}'],
            [$year, $month, $year, $month],
            $pattern
        );

        if (!str_ends_with($prefix, '/') && !str_ends_with($prefix, '-')) {
            $prefix .= '-';
        }

        return "{$prefix}{$rand}";
    }

    /**
     * Membuat satu invoice manual untuk siswa.
     */
    public function createInvoice(array $data): StudentInvoice
    {
        return DB::transaction(function () use ($data) {
            $date = $data['invoice_date'] ?? now()->toDateString();
            $invoiceNumber = $data['invoice_number'] ?? $this->generateInvoiceNumber($date, (int) $data['student_id']);
            $totalAmount = (float) $data['total_amount'];

            $dueDay = (int) app(SettingService::class)->get('finance_due_date_day', 10);
            $dueDate = $data['due_date'] ?? date('Y-m-', strtotime($date)) . str_pad((string) min(28, max(1, $dueDay)), 2, '0', STR_PAD_LEFT);

            $cashAccountId = $data['cash_account_id'] ?? null;
            $cashAccount = $cashAccountId ? CashAccount::find($cashAccountId) : null;

            return StudentInvoice::create([
                'student_id' => $data['student_id'],
                'fee_tariff_id' => $data['fee_tariff_id'] ?? null,
                'admission_fee_component_id' => $data['admission_fee_component_id'] ?? null,
                'extracurricular_id' => $data['extracurricular_id'] ?? null,
                'academic_year_id' => $data['academic_year_id'] ?? null,
                'cash_account_id' => $cashAccountId,
                'income_category_id' => $data['income_category_id'] ?? null,
                'fund_pocket' => $data['fund_pocket'] ?? ($cashAccount?->fund_pocket ?? 'operasional_umum'),
                'entity_scope' => $data['entity_scope'] ?? ($cashAccount?->entity_scope ?? 'yayasan'),
                'invoice_number' => $invoiceNumber,
                'title' => $data['title'],
                'period' => $data['period'] ?? null,
                'invoice_date' => $date,
                'due_date' => $dueDate,
                'total_amount' => $totalAmount,
                'paid_amount' => 0,
                'remaining_amount' => $totalAmount,
                'status' => 'belum_bayar',
                'notes' => $data['notes'] ?? null,
            ]);
        });
    }

    /**
     * Menerbitkan rangkaian tagihan periodik (bulanan atau tahunan) untuk satu siswa
     * dari periode mulai sampai periode akhir (mencegah duplikasi periode).
     */
    public function createMonthlySeriesUntilAcademicYearEnd(array $data): int
    {
        return DB::transaction(function () use ($data) {
            $academicYear = !empty($data['academic_year_id'])
                ? AcademicYear::find($data['academic_year_id'])
                : AcademicYear::where('is_active', true)->first();

            $comp = !empty($data['admission_fee_component_id'])
                ? AdmissionFeeComponent::find($data['admission_fee_component_id'])
                : null;
            $tariff = !empty($data['fee_tariff_id'])
                ? FeeTariff::find($data['fee_tariff_id'])
                : null;
            $ekskul = !empty($data['extracurricular_id'])
                ? \App\Models\Extracurricular::find($data['extracurricular_id'])
                : null;

            $cycle = $data['billing_cycle'] ?? $comp?->billing_cycle ?? $tariff?->billing_cycle ?? ($ekskul?->billing_type === 'bulanan' ? 'bulanan' : 'bulanan');
            $baseInvoiceDate = Carbon::parse($data['invoice_date'] ?? now());
            $baseDueDate = Carbon::parse($data['due_date'] ?? now()->addDays(10));
            $baseTitle = $this->extractMonthlyBaseTitle((string) ($data['title'] ?? ($comp?->name ?? $tariff?->name ?? $ekskul?->name ?? 'Tagihan Periodik')));
            $studentId = (int) $data['student_id'];

            $existingPeriods = StudentInvoice::where('student_id', $studentId)
                ->where('status', '!=', 'batal')
                ->whereNotNull('period')
                ->where(function ($q) use ($comp, $tariff, $ekskul, $baseTitle) {
                    if ($comp) {
                        $q->where('admission_fee_component_id', $comp->id)
                            ->orWhere('title', 'like', "{$baseTitle}%");
                    } elseif ($tariff) {
                        $q->where('fee_tariff_id', $tariff->id)
                            ->orWhere('title', 'like', "{$baseTitle}%");
                    } elseif ($ekskul) {
                        $q->where('extracurricular_id', $ekskul->id)
                            ->orWhere('title', 'like', "{$baseTitle}%");
                    } else {
                        $q->where('title', 'like', "{$baseTitle}%");
                    }
                })
                ->pluck('period')
                ->flip();

            // Mode Tahunan: periode berupa tahun (YYYY)
            if ($cycle === 'tahunan') {
                $startYear = !empty($data['period']) && preg_match('/^\d{4}/', (string) $data['period'], $ym)
                    ? (int) $ym[0]
                    : $baseInvoiceDate->year;
                $endYear = !empty($data['period_end']) && preg_match('/^\d{4}/', (string) $data['period_end'], $yme)
                    ? (int) $yme[0]
                    : $startYear;

                if ($endYear < $startYear) {
                    $endYear = $startYear;
                }

                $createdCount = 0;
                $maxYears = 12;
                for ($year = $startYear; $year <= $endYear && $maxYears-- > 0; $year++) {
                    $periodStr = (string) $year;
                    if ($existingPeriods->has($periodStr)) {
                        continue;
                    }

                    $offsetYears = $year - $startYear;
                    $invDate = $baseInvoiceDate->copy()->addYearsNoOverflow($offsetYears)->format('Y-m-d');
                    $dueDate = $baseDueDate->copy()->addYearsNoOverflow($offsetYears)->format('Y-m-d');

                    $this->createInvoice([
                        ...$data,
                        'academic_year_id' => $academicYear?->id ?? ($data['academic_year_id'] ?? null),
                        'title' => "{$baseTitle} - Periode {$periodStr}",
                        'period' => $periodStr,
                        'invoice_date' => $invDate,
                        'due_date' => $dueDate,
                    ]);
                    $createdCount++;
                }

                return $createdCount;
            }

            // Mode Bulanan: periode berupa YYYY-MM
            $startPeriod = !empty($data['period']) && preg_match('/^\d{4}-\d{2}$/', (string) $data['period'])
                ? (string) $data['period']
                : $baseInvoiceDate->format('Y-m');

            $startMonth = Carbon::createFromFormat('Y-m', $startPeriod)->startOfMonth();

            if (!empty($data['period_end']) && preg_match('/^\d{4}-\d{2}$/', (string) $data['period_end'])) {
                $endMonth = Carbon::createFromFormat('Y-m', (string) $data['period_end'])->startOfMonth();
            } else {
                $endMonth = $academicYear?->end_date
                    ? Carbon::parse($academicYear->end_date)->startOfMonth()
                    : $startMonth->copy();
            }

            if ($endMonth->lt($startMonth)) {
                $endMonth = $startMonth->copy();
            }

            $billingDay = min(28, max(1, (int) ($comp?->billing_day ?? $tariff?->billing_day ?? $ekskul?->billing_day ?? $baseInvoiceDate->day)));
            $dueDay = min(28, max(1, (int) ($comp?->due_day ?? $tariff?->due_day ?? $ekskul?->due_day ?? $baseDueDate->day)));

            $createdCount = 0;
            $cursor = $startMonth->copy();
            $maxMonths = 24;

            while ($cursor->lte($endMonth) && $maxMonths-- > 0) {
                $periodStr = $cursor->format('Y-m');
                if ($existingPeriods->has($periodStr)) {
                    $cursor->addMonthNoOverflow();
                    continue;
                }

                $isFirstMonth = $cursor->equalTo($startMonth);
                $invoiceDate = $isFirstMonth
                    ? $baseInvoiceDate->format('Y-m-d')
                    : sprintf('%s-%02d', $periodStr, $billingDay);

                if ($isFirstMonth) {
                    $dueDate = $baseDueDate->format('Y-m-d');
                } else {
                    $dueMonth = $dueDay < $billingDay
                        ? $cursor->copy()->addMonthNoOverflow()->format('Y-m')
                        : $periodStr;
                    $dueDate = sprintf('%s-%02d', $dueMonth, $dueDay);
                }

                $this->createInvoice([
                    ...$data,
                    'academic_year_id' => $academicYear?->id ?? ($data['academic_year_id'] ?? null),
                    'title' => "{$baseTitle} - Periode {$periodStr}",
                    'period' => $periodStr,
                    'invoice_date' => $invoiceDate,
                    'due_date' => $dueDate,
                ]);

                $createdCount++;
                $cursor->addMonthNoOverflow();
            }

            return $createdCount;
        });
    }

    /**
     * Memperbarui invoice tagihan siswa jika belum ada pembayaran.
     */
    public function updateInvoice(StudentInvoice $invoice, array $data): StudentInvoice
    {
        return DB::transaction(function () use ($invoice, $data) {
            if ($invoice->paid_amount > 0) {
                throw new \Exception('Tidak dapat mengubah tagihan yang sudah memiliki riwayat pembayaran.');
            }

            $totalAmount = (float) $data['total_amount'];

            $invoice->update([
                'title' => $data['title'] ?? $invoice->title,
                'period' => $data['period'] ?? $invoice->period,
                'invoice_date' => $data['invoice_date'] ?? $invoice->invoice_date,
                'due_date' => $data['due_date'] ?? $invoice->due_date,
                'total_amount' => $totalAmount,
                'remaining_amount' => $totalAmount,
                'notes' => $data['notes'] ?? $invoice->notes,
            ]);

            return $invoice->fresh();
        });
    }

    /**
     * Generate tagihan masal (contoh: SPP bulanan untuk semua siswa aktif atau per jalur belajar).
     * Menerapkan tarif khusus per siswa jika ada, atau menggunakan acuan nominal pos tarif.
     */
    public function generateBulkInvoices(array $data): int
    {
        return DB::transaction(function () use ($data) {
            $tariff = FeeTariff::findOrFail($data['fee_tariff_id']);
            $period = $data['period']; // YYYY-MM
            $invoiceDate = $data['invoice_date'];

            $dueDay = (int) app(SettingService::class)->get('finance_due_date_day', 10);
            $dueDate = $data['due_date'] ?? date('Y-m-', strtotime($invoiceDate)) . str_pad((string) min(28, max(1, $dueDay)), 2, '0', STR_PAD_LEFT);

            $title = $data['title'] ?? ($tariff->name . ' - Periode ' . $period);

            $studentQuery = Student::whereIn('status', ['aktif', 'belum_ada_kelas']);

            if (!empty($data['learning_type']) && $data['learning_type'] !== 'semua') {
                $studentQuery->where('learning_type', $data['learning_type']);
            } elseif ($tariff->learning_type !== 'semua') {
                $studentQuery->where('learning_type', $tariff->learning_type);
            }

            if (!empty($data['school_class_id'])) {
                $studentQuery->where('current_class_id', $data['school_class_id']);
            }

            $students = $studentQuery->get();
            $generatedCount = 0;

            // Ambil data tarif khusus per siswa untuk pos tarif ini
            $customTariffs = StudentFeeTariff::where('fee_tariff_id', $tariff->id)
                ->where('is_active', true)
                ->pluck('custom_amount', 'student_id');

            // Pre-fetch ID siswa yang sudah memiliki tagihan untuk pos tarif dan periode ini
            $existingStudentIds = StudentInvoice::where('fee_tariff_id', $tariff->id)
                ->where('period', $period)
                ->whereIn('student_id', $students->pluck('id'))
                ->pluck('student_id')
                ->flip();

            $tariffCashAccount = $tariff->cash_account_id ? CashAccount::find($tariff->cash_account_id) : null;
            $resolvedFundPocket = $tariff->fund_pocket ?? ($tariffCashAccount?->fund_pocket ?? 'operasional_umum');
            $resolvedEntityScope = $tariff->entity_scope ?? ($tariffCashAccount?->entity_scope ?? 'yayasan');

            foreach ($students as $student) {
                // Cegah duplikasi tagihan untuk pos tarif dan periode yang sama
                if ($existingStudentIds->has($student->id)) {
                    continue;
                }

                $invoiceNumber = $this->generateInvoiceNumber($invoiceDate, $student->id);

                // Gunakan tarif khusus siswa jika tersedia, jika tidak gunakan acuan nominal pos tarif
                $studentAmount = isset($customTariffs[$student->id])
                    ? (float) $customTariffs[$student->id]
                    : (float) ($data['amount'] ?? $tariff->amount ?? 0);

                StudentInvoice::create([
                    'student_id' => $student->id,
                    'fee_tariff_id' => $tariff->id,
                    'academic_year_id' => $tariff->academic_year_id,
                    'cash_account_id' => $tariff->cash_account_id,
                    'income_category_id' => $tariff->income_category_id,
                    'fund_pocket' => $resolvedFundPocket,
                    'entity_scope' => $resolvedEntityScope,
                    'invoice_number' => $invoiceNumber,
                    'title' => $title,
                    'period' => $period,
                    'invoice_date' => $invoiceDate,
                    'due_date' => $dueDate,
                    'total_amount' => $studentAmount,
                    'paid_amount' => 0,
                    'remaining_amount' => $studentAmount,
                    'status' => 'belum_bayar',
                    'notes' => isset($customTariffs[$student->id])
                        ? "Diterbitkan dengan tarif khusus siswa untuk {$student->name}"
                        : "Tagihan massal di-generate otomatis untuk {$student->name}",
                ]);

                $generatedCount++;
            }

            return $generatedCount;
        });
    }

    /**
     * Sinkronisasi & penerbitan otomatis tagihan bulanan (SPP, katering, dll.)
     * sesuai jadwal tanggal penagihan (billing_day) dan jatuh tempo (due_day) masing-masing pos biaya.
     */
    public function syncDueMonthlyInvoices(?Carbon $referenceDate = null): int
    {
        $now = $referenceDate ? $referenceDate->copy() : now();
        $period = $now->format('Y-m');
        $globalDueDay = (int) app(SettingService::class)->get('finance_due_date_day', 10);
        $totalGenerated = 0;

        // 1. Pos Tarif Bulanan (FeeTariff)
        $monthlyTariffs = FeeTariff::where('is_active', true)
            ->where('billing_cycle', 'bulanan')
            ->where('auto_generate', true)
            ->get();

        foreach ($monthlyTariffs as $tariff) {
            $billingDay = min(28, max(1, (int) ($tariff->billing_day ?? 1)));
            if ($now->day < $billingDay) {
                continue;
            }

            $dueDay = min(28, max(1, (int) ($tariff->due_day ?? $globalDueDay)));
            $invoiceDate = sprintf('%s-%02d', $period, $billingDay);
            $dueMonth = $dueDay < $billingDay ? $now->copy()->addMonthNoOverflow()->format('Y-m') : $period;
            $dueDate = sprintf('%s-%02d', $dueMonth, $dueDay);

            $totalGenerated += $this->generateBulkInvoices([
                'fee_tariff_id' => $tariff->id,
                'period' => $period,
                'invoice_date' => $invoiceDate,
                'due_date' => $dueDate,
                'title' => "{$tariff->name} - Periode {$period}",
            ]);
        }

        // 2. Master Komponen Biaya Bulanan (AdmissionFeeComponent)
        $monthlyComponents = AdmissionFeeComponent::where('is_active', true)
            ->where('billing_cycle', 'bulanan')
            ->where('auto_generate', true)
            ->where('default_amount', '>', 0)
            ->get();

        if ($monthlyComponents->isEmpty()) {
            return $totalGenerated;
        }

        $activeYearId = AcademicYear::where('is_active', true)->value('id');
        $activeStudents = Student::whereIn('status', ['aktif', 'belum_ada_kelas'])->get();
        if ($activeStudents->isEmpty()) {
            return $totalGenerated;
        }

        foreach ($monthlyComponents as $comp) {
            $billingDay = min(28, max(1, (int) ($comp->billing_day ?? 1)));
            if ($now->day < $billingDay) {
                continue;
            }

            // Lewati jika sudah ditangani oleh FeeTariff dengan nama yang sama
            if ($monthlyTariffs->contains(fn ($t) => strcasecmp($t->name, $comp->name) === 0)) {
                continue;
            }

            $dueDay = min(28, max(1, (int) ($comp->due_day ?? $globalDueDay)));
            $invoiceDate = sprintf('%s-%02d', $period, $billingDay);
            $dueMonth = $dueDay < $billingDay ? $now->copy()->addMonthNoOverflow()->format('Y-m') : $period;
            $dueDate = sprintf('%s-%02d', $dueMonth, $dueDay);
            $title = "{$comp->name} - Periode {$period}";

            $existingStudentIds = StudentInvoice::where('period', $period)
                ->where('status', '!=', 'batal')
                ->where(function ($q) use ($comp) {
                    $q->where('admission_fee_component_id', $comp->id)
                        ->orWhere('title', 'like', "{$comp->name}%");
                })
                ->whereIn('student_id', $activeStudents->pluck('id'))
                ->pluck('student_id')
                ->flip();

            $cashAccount = $comp->cash_account_id ? CashAccount::find($comp->cash_account_id) : null;

            DB::transaction(function () use ($activeStudents, $existingStudentIds, $comp, $activeYearId, $cashAccount, $period, $invoiceDate, $dueDate, $title, &$totalGenerated) {
                foreach ($activeStudents as $student) {
                    if ($existingStudentIds->has($student->id)) {
                        continue;
                    }

                    $amount = (float) $comp->default_amount;
                    StudentInvoice::create([
                        'student_id' => $student->id,
                        'admission_fee_component_id' => $comp->id,
                        'academic_year_id' => $activeYearId,
                        'cash_account_id' => $comp->cash_account_id,
                        'income_category_id' => $comp->income_category_id,
                        'fund_pocket' => $cashAccount?->fund_pocket ?? 'operasional_umum',
                        'entity_scope' => $cashAccount?->entity_scope ?? 'yayasan',
                        'invoice_number' => $this->generateInvoiceNumber($invoiceDate, $student->id),
                        'title' => $title,
                        'period' => $period,
                        'invoice_date' => $invoiceDate,
                        'due_date' => $dueDate,
                        'total_amount' => $amount,
                        'paid_amount' => 0,
                        'remaining_amount' => $amount,
                        'status' => 'belum_bayar',
                        'notes' => "Tagihan bulanan otomatis ({$comp->name}) periode {$period}",
                    ]);

                    $totalGenerated++;
                }
            });
        }

        return $totalGenerated;
    }

    /**
     * Mencatat transaksi pembayaran dari siswa atas invoice tertentu.
     */
    public function recordPayment(StudentInvoice $invoice, array $data, ?int $userId = null): StudentPayment
    {
        return DB::transaction(function () use ($invoice, $data, $userId) {
            $invoice = StudentInvoice::lockForUpdate()->findOrFail($invoice->id);
            $paymentAmount = (float) $data['amount'];
            $remainingAmount = (float) $invoice->remaining_amount;

            if ($invoice->status === 'batal') {
                throw ValidationException::withMessages([
                    'amount' => 'Tagihan yang sudah dibatalkan tidak dapat dibayar.',
                ]);
            }

            if ($remainingAmount <= 0 || $invoice->status === 'lunas') {
                throw ValidationException::withMessages([
                    'amount' => 'Tagihan ini sudah lunas.',
                ]);
            }

            if ($paymentAmount <= 0) {
                throw ValidationException::withMessages([
                    'amount' => 'Nominal pembayaran harus lebih dari Rp 0.',
                ]);
            }

            if ($paymentAmount > $remainingAmount) {
                throw ValidationException::withMessages([
                    'amount' => 'Nominal pembayaran melebihi sisa tagihan (Rp ' . number_format($remainingAmount, 0, ',', '.') . ').',
                ]);
            }

            $paymentDate = $data['payment_date'] ?? now()->toDateString();
            $paymentNumber = $this->generatePaymentNumber($paymentDate);

            // 1. Catat transaksi pembayaran
            $payment = StudentPayment::create([
                'student_invoice_id' => $invoice->id,
                'student_id' => $invoice->student_id,
                'recorded_by' => $userId,
                'payment_number' => $paymentNumber,
                'payment_date' => $paymentDate,
                'amount' => $paymentAmount,
                'payment_method' => $data['payment_method'] ?? 'tunai',
                'reference_number' => $data['reference_number'] ?? null,
                'receipt_file' => $data['receipt_file'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);

            // 2. Perbarui kalkulasi invoice
            $newPaidAmount = (float) $invoice->paid_amount + $paymentAmount;
            $newRemainingAmount = max(0, (float) $invoice->total_amount - $newPaidAmount);

            $status = 'belum_bayar';
            if ($newRemainingAmount <= 0) {
                $status = 'lunas';
            } elseif ($newPaidAmount > 0) {
                $status = 'sebagian';
            }

            $invoice->update([
                'paid_amount' => $newPaidAmount,
                'remaining_amount' => $newRemainingAmount,
                'status' => $status,
            ]);

            // 3. Sinkronisasi otomatis ke Buku Kas Umum & Akun Kas/Bank
            // A. Deteksi akun kas penerima:
            // Prioritas 1: Dipilih secara eksplisit pada formulir bayar
            // Prioritas 2: Akun Kas/Bank tujuan yang disetel pada Pos Tarif (fee_tariffs.cash_account_id)
            // Prioritas 3: Akun Kas/Bank default dari Pos Kategori Pemasukan pos tarif (incomeCategory.default_cash_account_id)
            // Prioritas 4: Rekening penampung default dari kategori SPP Siswa (INC-SPP)
            // Prioritas 5: Akun kas aktif yang sesuai jenis metode pembayaran

            $invoice->loadMissing(['student', 'feeTariff.incomeCategory', 'feeTariff.cashAccount']);
            $tariff = $invoice->feeTariff;
            $sppCategory = IncomeCategory::where('is_active', true)
                ->where(function ($q) {
                    $q->where('type', 'spp_siswa')->orWhere('code', 'INC-SPP');
                })
                ->first();

            $targetIncomeCategoryId = $invoice->income_category_id ?? $tariff?->income_category_id ?? $sppCategory?->id;

            $cashAccount = null;
            if (!empty($data['cash_account_id'])) {
                $cashAccount = CashAccount::where('id', $data['cash_account_id'])->where('is_active', true)->first();
            }

            // Gunakan rekening yang disetel spesifik pada invoice ini
            if (!$cashAccount && $invoice->cash_account_id) {
                $cashAccount = CashAccount::where('id', $invoice->cash_account_id)->where('is_active', true)->first();
            }

            // Gunakan rekening yang disetel spesifik pada pos tarif ini
            if (!$cashAccount && $tariff?->cash_account_id) {
                $cashAccount = CashAccount::where('id', $tariff->cash_account_id)->where('is_active', true)->first();
            }

            // Gunakan rekening default pos kategori pemasukan pos tarif
            if (!$cashAccount && $tariff?->incomeCategory?->default_cash_account_id) {
                $cashAccount = CashAccount::where('id', $tariff->incomeCategory->default_cash_account_id)->where('is_active', true)->first();
            }

            // Gunakan rekening penampung SPP default
            if (!$cashAccount && $sppCategory?->default_cash_account_id) {
                $defaultAcc = CashAccount::where('id', $sppCategory->default_cash_account_id)->where('is_active', true)->first();
                if ($defaultAcc) {
                    $paymentMethod = $data['payment_method'] ?? 'tunai';
                    if ($paymentMethod !== 'tunai' || $defaultAcc->type === 'tunai') {
                        $cashAccount = $defaultAcc;
                    }
                }
            }

            // Fallback: akun kas aktif sesuai tipe metode
            if (!$cashAccount) {
                $accountType = ($data['payment_method'] ?? 'tunai') === 'tunai' ? 'tunai' : 'bank';
                $cashAccount = CashAccount::where('is_active', true)
                    ->where('type', $accountType)
                    ->first()
                    ?? CashAccount::where('is_active', true)->first();
            }

            if (!$cashAccount) {
                throw ValidationException::withMessages([
                    'cash_account_id' => 'Belum ada akun kas/bank aktif. Silakan buat atau aktifkan akun kas terlebih dahulu di Pengaturan Keuangan.',
                ]);
            }

            app(CashTransactionService::class)->recordTransaction([
                'cash_account_id' => $cashAccount->id,
                'type' => 'in',
                'income_category_id' => $targetIncomeCategoryId,
                'source_type' => 'student_billing',
                'student_payment_id' => $payment->id,
                'transaction_date' => $paymentDate,
                'amount' => $paymentAmount,
                'payment_method' => $data['payment_method'] ?? 'tunai',
                'recipient_or_payer' => $invoice->student?->name ?? 'Siswa',
                'reference_number' => $paymentNumber,
                'description' => "Penerimaan pembayaran {$invoice->title} ({$paymentNumber})",
                'fund_pocket' => $invoice->fund_pocket ?? ($cashAccount->fund_pocket ?? 'operasional_umum'),
                'entity_scope' => $invoice->entity_scope ?? ($cashAccount->entity_scope ?? 'yayasan'),
            ], $userId);

            return $payment;
        });
    }

    /**
     * Membatalkan / menghapus tagihan jika belum ada pembayaran.
     */
    public function cancelInvoice(StudentInvoice $invoice): bool
    {
        return DB::transaction(function () use ($invoice) {
            if ($invoice->paid_amount > 0) {
                throw new \Exception('Tidak dapat menghapus tagihan yang sudah memiliki transaksi pembayaran.');
            }

            return $invoice->delete();
        });
    }

    /**
     * Mengambil seluruh invoice dalam satu paket cicilan (termin) atau seri tagihan bulanan (SPP, dll.) yang sama.
     */
    public function getInstallmentSeries(StudentInvoice $invoice): array
    {
        $invoice->loadMissing(['feeTariff', 'admissionFeeComponent', 'extracurricular']);

        $offerNumber = null;
        if ($invoice->notes && preg_match('/TC-\d{6}-\d{4}/', $invoice->notes, $matches)) {
            $offerNumber = $matches[0];
        }

        $isInstallment = $invoice->feeTariff?->billing_cycle === 'cicilan'
            || (bool) preg_match('/(cicilan|termin|dp|uang muka|angsuran)/i', $invoice->title)
            || ($invoice->notes && (bool) preg_match('/invoice cicilan/i', $invoice->notes));

        $isMonthly = !$isInstallment && (
            $invoice->feeTariff?->billing_cycle === 'bulanan'
            || $invoice->admissionFeeComponent?->billing_cycle === 'bulanan'
            || $invoice->extracurricular?->billing_type === 'bulanan'
            || (!empty($invoice->period) && (bool) preg_match('/^\d{4}-\d{2}$/', $invoice->period))
            || (bool) preg_match('/\bspp\b|bulanan/i', $invoice->title)
        );

        $query = StudentInvoice::with(['student.currentClass', 'feeTariff', 'admissionFeeComponent', 'extracurricular', 'payments.recordedBy'])
            ->where('student_id', $invoice->student_id)
            ->where('status', '!=', 'batal');

        if ($isMonthly) {
            $baseTitle = $this->extractMonthlyBaseTitle($invoice->title);
            if ($invoice->fee_tariff_id) {
                $query->where('fee_tariff_id', $invoice->fee_tariff_id);
            } elseif ($invoice->admission_fee_component_id) {
                $query->where('admission_fee_component_id', $invoice->admission_fee_component_id);
            } elseif ($invoice->extracurricular_id) {
                $query->where('extracurricular_id', $invoice->extracurricular_id);
            } else {
                $query->where('title', 'like', "{$baseTitle}%");
            }
            $siblings = $query->orderByRaw('COALESCE(period, "") asc')->orderBy('due_date')->orderBy('id')->get();
        } else {
            $baseTitle = trim((string) preg_replace('/\s*\([^)]*(cicilan|termin|dp|uang muka|angsuran)[^)]*\)/i', '', $invoice->title));
            if ($offerNumber) {
                $query->where('notes', 'like', "%{$offerNumber}%");
            } else {
                $query->where('title', 'like', "{$baseTitle}%");
            }
            $siblings = $query->orderBy('due_date')->orderBy('id')->get();
        }

        $activeInstallment = $siblings->first(fn ($item) => $item->status !== 'lunas');

        return [
            'base_title' => $baseTitle,
            'group_type' => $isMonthly ? 'monthly' : 'installment',
            'is_installment_group' => !$isMonthly && ($siblings->count() > 1 || $isInstallment),
            'is_monthly_group' => $isMonthly,
            'installment_count' => $siblings->count(),
            'installment_paid_count' => $siblings->where('status', 'lunas')->count(),
            'total_amount' => (float) $siblings->sum('total_amount'),
            'paid_amount' => (float) $siblings->sum('paid_amount'),
            'remaining_amount' => (float) $siblings->sum('remaining_amount'),
            'active_installment' => $activeInstallment ?: $siblings->last(),
            'installments' => $siblings,
        ];
    }

    /**
     * Mengambil opsi data relasi form (siswa, tarif, tahun ajaran, kelas).
     */
    public function getFormData(): array
    {
        return [
            'students' => Student::whereIn('status', ['aktif', 'belum_ada_kelas', 'calon_siswa'])
                ->with([
                    'currentClass:id,name',
                    'customTariffs:id,student_id,fee_tariff_id,custom_amount,notes',
                ])
                ->orderBy('name')
                ->get(['id', 'name', 'nis', 'status', 'learning_type', 'current_class_id']),
            'tariffs' => FeeTariff::where('is_active', true)
                ->with([
                    'cashAccount:id,name,type,bank_name,account_number',
                    'incomeCategory:id,code,name',
                    'studentTariffs:id,student_id,fee_tariff_id,custom_amount,notes',
                ])
                ->orderBy('name')
                ->get(),
            'admission_components' => AdmissionFeeComponent::where('is_active', true)
                ->with([
                    'cashAccount:id,name,type,bank_name,account_number',
                    'incomeCategory:id,code,name',
                ])
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(['id', 'code', 'name', 'fee_type', 'default_amount', 'billing_cycle', 'billing_day', 'due_day', 'auto_generate', 'cash_account_id', 'income_category_id']),
            'academic_years' => AcademicYear::orderByDesc('is_active')
                ->orderByDesc('id')
                ->get(['id', 'name', 'start_date', 'end_date', 'is_active']),
            'classes' => SchoolClass::orderBy('name')
                ->get(['id', 'name']),
        ];
    }
}
