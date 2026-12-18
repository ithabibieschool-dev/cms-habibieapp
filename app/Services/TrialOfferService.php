<?php

namespace App\Services;

use App\Models\FeeTariff;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\TrialClass;
use App\Models\TrialClassOffer;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class TrialOfferService
{
    public function __construct(
        protected BillingPaymentService $billingService,
        protected SettingService $settingService
    ) {}

    /**
     * Normalisasi dan validasi array komponen biaya kustom.
     */
    public function normalizeCustomFeeItems(array $items): array
    {
        $normalized = [];

        foreach ($items as $index => $item) {
            $name = trim((string) ($item['name'] ?? ''));
            if ($name === '') {
                continue;
            }

            $amount = max(0, (float) ($item['amount'] ?? 0));
            $discount = max(0, (float) ($item['discount'] ?? 0));
            $finalAmount = isset($item['final_amount'])
                ? max(0, (float) $item['final_amount'])
                : max(0, $amount - $discount);

            $type = $item['type'] ?? 'general';
            $billingType = $item['billing_type'] ?? 'sekali_bayar';

            $normalized[] = [
                'id' => $item['id'] ?? ('item_' . ($index + 1) . '_' . substr(md5(uniqid()), 0, 6)),
                'fee_tariff_id' => !empty($item['fee_tariff_id']) ? (int) $item['fee_tariff_id'] : null,
                'name' => $name,
                'type' => $type,
                'amount' => $amount,
                'discount' => $discount,
                'final_amount' => $finalAmount,
                'billing_type' => $billingType,
                'installment_eligible' => (bool) ($item['installment_eligible'] ?? ($type === 'entrance_fee' || $billingType === 'sekali_bayar')),
                'income_category_id' => !empty($item['income_category_id']) ? (int) $item['income_category_id'] : null,
                'income_category_name' => $item['income_category_name'] ?? null,
                'cash_account_id' => !empty($item['cash_account_id']) ? (int) $item['cash_account_id'] : null,
                'cash_account_name' => $item['cash_account_name'] ?? null,
                'notes' => $item['notes'] ?? null,
            ];
        }

        return $normalized;
    }

    /**
     * Menerbitkan Surat Penawaran Biaya Pendidikan baru untuk calon siswa trial.
     */
    public function generateOffer(TrialClass $trialClass, array $data, ?int $userId = null): TrialClassOffer
    {
        return DB::transaction(function () use ($trialClass, $data, $userId) {
            $year = date('Y');
            $month = date('m');
            $rand = strtoupper(substr(uniqid(), -4));
            $offerNumber = "SPB/{$year}{$month}/{$rand}";

            $issueDate = $data['issue_date'] ?? now()->toDateString();
            $validUntil = $data['valid_until'] ?? Carbon::parse($issueDate)->addDays(14)->toDateString();

            $customItems = [];
            if (!empty($data['custom_fee_items']) && is_array($data['custom_fee_items'])) {
                $customItems = $this->normalizeCustomFeeItems($data['custom_fee_items']);
            }

            // Jika ada custom items, agregasikan komponen ke field standar
            if (!empty($customItems)) {
                $stdEntrance = 0.0;
                $stdSpp = 0.0;
                $stdUniform = 0.0;
                $totalDiscount = 0.0;

                foreach ($customItems as $item) {
                    $totalDiscount += (float) ($item['discount'] ?? 0);
                    if ($item['installment_eligible'] || $item['type'] === 'entrance_fee') {
                        $stdEntrance += (float) $item['amount'];
                    } elseif ($item['type'] === 'spp_bulanan' || $item['billing_type'] === 'bulanan') {
                        $stdSpp += (float) $item['amount'];
                    } else {
                        $stdUniform += (float) $item['amount'];
                    }
                }
            } else {
                $stdEntrance = (float) ($data['standard_entrance_fee'] ?? 5000000);
                $stdSpp = (float) ($data['standard_monthly_spp'] ?? 450000);
                $stdUniform = (float) ($data['standard_uniform_book_fee'] ?? 1200000);
                $totalDiscount = (float) ($data['discount_amount'] ?? 0);

                // Buat item default agar data selalu terstruktur
                $customItems = [
                    [
                        'id' => 'item_entrance_1',
                        'fee_tariff_id' => null,
                        'name' => 'Uang Pangkal / Biaya Masuk',
                        'type' => 'entrance_fee',
                        'amount' => $stdEntrance,
                        'discount' => $totalDiscount,
                        'final_amount' => max(0, $stdEntrance - $totalDiscount),
                        'billing_type' => 'sekali_bayar',
                        'installment_eligible' => true,
                        'income_category_id' => null,
                        'cash_account_id' => null,
                    ],
                    [
                        'id' => 'item_spp_1',
                        'fee_tariff_id' => null,
                        'name' => 'SPP Bulan Pertama',
                        'type' => 'spp_bulanan',
                        'amount' => $stdSpp,
                        'discount' => 0,
                        'final_amount' => $stdSpp,
                        'billing_type' => 'bulanan',
                        'installment_eligible' => false,
                        'income_category_id' => null,
                        'cash_account_id' => null,
                    ],
                ];
                if ($stdUniform > 0) {
                    $customItems[] = [
                        'id' => 'item_uniform_1',
                        'fee_tariff_id' => null,
                        'name' => 'Paket Perlengkapan Seragam & Buku',
                        'type' => 'general',
                        'amount' => $stdUniform,
                        'discount' => 0,
                        'final_amount' => $stdUniform,
                        'billing_type' => 'sekali_bayar',
                        'installment_eligible' => false,
                        'income_category_id' => null,
                        'cash_account_id' => null,
                    ];
                }
            }

            return TrialClassOffer::create([
                'trial_class_id' => $trialClass->id,
                'offer_number' => $offerNumber,
                'issue_date' => $issueDate,
                'valid_until' => $validUntil,
                'standard_entrance_fee' => $stdEntrance,
                'standard_monthly_spp' => $stdSpp,
                'standard_uniform_book_fee' => $stdUniform,
                'custom_fee_items' => $customItems,
                'negotiated_entrance_fee' => $stdEntrance,
                'negotiated_monthly_spp' => $stdSpp,
                'discount_amount' => $totalDiscount,
                'discount_notes' => $data['discount_notes'] ?? null,
                'payment_scheme' => 'lunas_tunai',
                'installment_count' => 1,
                'installment_details' => null,
                'negotiation_status' => 'dikirim',
                'negotiation_notes' => $data['notes'] ?? $data['negotiation_notes'] ?? 'Surat penawaran biaya pendidikan resmi pasca-trial class.',
                'created_by' => $userId,
            ]);
        });
    }

    /**
     * Memperbarui hasil tawar-menawar / negosiasi pendanaan dengan orang tua siswa.
     */
    public function updateNegotiation(TrialClassOffer $offer, array $data): TrialClassOffer
    {
        return DB::transaction(function () use ($offer, $data) {
            $scheme = $data['payment_scheme'] ?? $offer->payment_scheme;
            $installmentCount = (int) ($data['installment_count'] ?? 1);

            if ($scheme === 'lunas_tunai') {
                $installmentCount = 1;
            } elseif ($scheme === 'cicilan_3x') {
                $installmentCount = 3;
            } elseif ($scheme === 'cicilan_6x') {
                $installmentCount = 6;
            } elseif ($scheme === 'cicilan_12x') {
                $installmentCount = 12;
            }

            $customItems = $offer->custom_fee_items ?? [];
            if (!empty($data['custom_fee_items']) && is_array($data['custom_fee_items'])) {
                $customItems = $this->normalizeCustomFeeItems($data['custom_fee_items']);
            }

            $negotiatedEntrance = (float) ($data['negotiated_entrance_fee'] ?? $offer->negotiated_entrance_fee);
            $negotiatedSpp = (float) ($data['negotiated_monthly_spp'] ?? $offer->negotiated_monthly_spp);
            $discount = (float) ($data['discount_amount'] ?? $offer->discount_amount);

            if (!empty($customItems)) {
                $installmentBaseTotal = 0.0;
                $totalDisc = 0.0;
                $totEntrance = 0.0;
                $totSpp = 0.0;

                foreach ($customItems as $item) {
                    $totalDisc += (float) ($item['discount'] ?? 0);
                    if (!empty($item['installment_eligible']) || ($item['type'] ?? '') === 'entrance_fee') {
                        $installmentBaseTotal += (float) ($item['final_amount'] ?? 0);
                        $totEntrance += (float) ($item['amount'] ?? 0);
                    } elseif (($item['type'] ?? '') === 'spp_bulanan' || ($item['billing_type'] ?? '') === 'bulanan') {
                        $totSpp += (float) ($item['final_amount'] ?? 0);
                    }
                }

                $discount = $totalDisc;
                $negotiatedEntrance = $totEntrance;
                $negotiatedSpp = $totSpp > 0 ? $totSpp : $negotiatedSpp;
                $netEntrance = max(0, $installmentBaseTotal);
            } else {
                $netEntrance = max(0, $negotiatedEntrance - $discount);
            }

            // Generate rincian termin cicilan otomatis
            $installmentDetails = [];
            $isInstallment = ($scheme !== 'lunas_tunai' && $installmentCount > 1);
            $downPayment = $isInstallment
                ? min($netEntrance, max(0.0, (float) ($data['down_payment'] ?? $offer->down_payment ?? 0)))
                : 0.0;

            $startMonthStr = $data['installment_start_month'] ?? $offer->installment_start_month;
            if (empty($startMonthStr) || !preg_match('/^\d{4}-\d{2}$/', $startMonthStr)) {
                $startMonthStr = now()->addMonth()->format('Y-m');
            }

            $dueDay = (int) ($data['installment_due_day'] ?? $offer->installment_due_day ?? 10);
            if ($dueDay < 1) $dueDay = 10;
            if ($dueDay > 28) $dueDay = 28;

            if ($installmentCount > 1 && $netEntrance > 0) {
                $remainingToSplit = max(0.0, $netEntrance - $downPayment);
                $baseAmount = floor($remainingToSplit / $installmentCount);
                $remainder = $remainingToSplit - ($baseAmount * $installmentCount);
                $termIndex = 1;

                // Jika ada DP, masukkan sebagai termin pembayaran awal
                if ($downPayment > 0) {
                    $installmentDetails[] = [
                        'term' => $termIndex,
                        'installment_number' => $termIndex,
                        'name' => 'Uang Muka (Down Payment / DP)',
                        'description' => 'Uang Muka (DP) saat konfirmasi kesepakatan pendaftaran',
                        'amount' => (float) $downPayment,
                        'due_date' => now()->toDateString(),
                        'is_dp' => true,
                    ];
                    $termIndex++;
                }

                $startCarbon = Carbon::createFromFormat('Y-m', $startMonthStr)->startOfMonth();

                for ($i = 1; $i <= $installmentCount; $i++) {
                    $amount = $baseAmount + ($i === 1 ? $remainder : 0);
                    $targetMonth = $startCarbon->copy()->addMonths($i - 1);
                    $day = min($dueDay, $targetMonth->daysInMonth);
                    $dueDate = $targetMonth->day($day)->toDateString();

                    $installmentDetails[] = [
                        'term' => $termIndex,
                        'installment_number' => $termIndex,
                        'name' => "Cicilan ke-{$i} dari {$installmentCount}",
                        'description' => "Angsuran ke-{$i} ({$installmentCount}x termin)",
                        'amount' => (float) $amount,
                        'due_date' => $dueDate,
                        'is_dp' => false,
                    ];
                    $termIndex++;
                }
            }

            $offer->update([
                'custom_fee_items' => $customItems,
                'negotiated_entrance_fee' => $negotiatedEntrance,
                'negotiated_monthly_spp' => $negotiatedSpp,
                'discount_amount' => $discount,
                'discount_notes' => $data['discount_notes'] ?? null,
                'payment_scheme' => $scheme,
                'installment_count' => $installmentCount,
                'down_payment' => $downPayment,
                'installment_start_month' => $isInstallment ? $startMonthStr : null,
                'installment_due_day' => $isInstallment ? $dueDay : null,
                'installment_details' => $installmentDetails,
                'negotiation_status' => $data['negotiation_status'] ?? 'dalam_negosiasi',
                'negotiation_notes' => $data['negotiation_notes'] ?? $data['notes'] ?? $offer->negotiation_notes,
            ]);

            return $offer->fresh(['trialClass']);
        });
    }

    /**
     * Konfirmasi Kesepakatan (Deal) di Step 4 disertai upload surat penawaran bertandatangan orang tua.
     * Mengarahkan calon siswa langsung ke Step 5 (Verifikasi Pembayaran).
     */
    public function approveDeal(TrialClassOffer $offer, array $data, ?int $userId = null): TrialClassOffer
    {
        return DB::transaction(function () use ($offer, $data, $userId) {
            $updateData = [
                'negotiation_status' => 'deal_disetujui',
                'deal_date' => now()->toDateString(),
            ];

            if (!empty($data['contract_file_path'])) {
                $updateData['contract_file_path'] = $data['contract_file_path'];
                $updateData['contract_signed_at'] = now();
            }

            if (!empty($data['notes'])) {
                $updateData['negotiation_notes'] = $data['notes'];
            }

            if (empty($offer->payment_verification_status)) {
                $updateData['payment_verification_status'] = 'belum_bayar';
            }

            $offer->update($updateData);

            return $offer->fresh(['trialClass']);
        });
    }

    /**
     * Memverifikasi pembayaran awal calon siswa (item lunas vs belum lunas & bukti transfer).
     */
    public function verifyPayment(TrialClassOffer $offer, array $data, ?int $userId = null): TrialClassOffer
    {
        return DB::transaction(function () use ($offer, $data, $userId) {
            $paidItems = (array) ($data['paid_items'] ?? []);

            // Gabungkan berkas bukti transfer baru jika ada
            $receiptPaths = $offer->payment_receipt_paths ?? [];
            if (!empty($data['payment_receipt_paths']) && is_array($data['payment_receipt_paths'])) {
                foreach ($data['payment_receipt_paths'] as $path) {
                    if (!empty($path) && !in_array($path, $receiptPaths)) {
                        $receiptPaths[] = $path;
                    }
                }
            }
            if (!empty($data['payment_receipt_path']) && !in_array($data['payment_receipt_path'], $receiptPaths)) {
                $receiptPaths[] = $data['payment_receipt_path'];
            }

            // Hitung status pelunasan berdasarkan payable_items
            $payableItems = $offer->payable_items;
            $totalCount = count($payableItems);
            $paidCount = count($paidItems);

            if ($paidCount >= $totalCount && $totalCount > 0) {
                $status = 'lunas';
            } elseif ($paidCount > 0) {
                $status = 'sebagian_lunas';
            } else {
                $status = 'belum_bayar';
            }

            $updateData = [
                'payment_verification_status' => $status,
                'verified_paid_items' => array_values($paidItems),
                'payment_verified_at' => now(),
                'payment_receipt_paths' => array_values($receiptPaths),
                'payment_receipt_path' => $receiptPaths[0] ?? $offer->payment_receipt_path,
            ];

            if (!empty($data['payment_notes'])) {
                $updateData['initial_payment_notes'] = $data['payment_notes'];
            }

            // Jika status offer sebelumnya adalah negosiasi / belum deal, pindahkan ke status verifikasi_pembayaran
            if (in_array($offer->negotiation_status, ['draft', 'dikirim', 'dalam_negosiasi'])) {
                $updateData['negotiation_status'] = 'verifikasi_pembayaran';
            }

            $offer->update($updateData);

            return $offer->fresh(['trialClass']);
        });
    }

    /**
     * Konversi 1-Klik: Mendaftarkan siswa aktif ke Buku Induk & menerbitkan tagihan invoice otomatis.
     */
    /**
     * Step 5 -> Step 6: Menyetujui penerimaan siswa dan menerbitkan Kontrak Siswa (belum masuk Buku Induk sebelum kontrak ditandatangani & diunggah).
     */
    public function acceptForContract(TrialClassOffer $offer, array $placementData): TrialClassOffer
    {
        return DB::transaction(function () use ($offer, $placementData) {
            $today = now()->toDateString();
            $paidItems = (array) ($placementData['paid_items'] ?? $offer->verified_paid_items ?? []);

            $offerUpdateData = [
                'negotiation_status' => 'deal_disetujui',
                'deal_date' => $offer->deal_date ?? $today,
                'target_school_class_id' => $placementData['school_class_id'] ?? $offer->target_school_class_id,
                'student_contract_status' => 'menunggu_ttd',
                'pending_payment_method' => $placementData['payment_method'] ?? $offer->pending_payment_method ?? 'transfer_bank',
            ];

            if (!empty($placementData['contract_file_path'])) {
                $offerUpdateData['contract_file_path'] = $placementData['contract_file_path'];
                $offerUpdateData['contract_signed_at'] = $offer->contract_signed_at ?? now();
            }

            if (!empty($placementData['payment_receipt_paths'])) {
                $existingReceipts = $offer->payment_receipt_paths ?? [];
                $merged = array_values(array_unique(array_merge($existingReceipts, (array) $placementData['payment_receipt_paths'])));
                $offerUpdateData['payment_receipt_paths'] = $merged;
                $offerUpdateData['payment_receipt_path'] = $merged[0] ?? null;
            } elseif (!empty($placementData['payment_receipt_path'])) {
                $existingReceipts = $offer->payment_receipt_paths ?? [];
                if (!in_array($placementData['payment_receipt_path'], $existingReceipts)) {
                    $existingReceipts[] = $placementData['payment_receipt_path'];
                }
                $offerUpdateData['payment_receipt_paths'] = $existingReceipts;
                $offerUpdateData['payment_receipt_path'] = $existingReceipts[0] ?? $placementData['payment_receipt_path'];
            }

            if (!empty($placementData['payment_notes'])) {
                $offerUpdateData['initial_payment_notes'] = $placementData['payment_notes'];
            }

            if (!empty($paidItems)) {
                $offerUpdateData['verified_paid_items'] = array_values($paidItems);
                $offerUpdateData['payment_verification_status'] = count($paidItems) >= count($offer->payable_items) ? 'lunas' : 'sebagian_lunas';
                $offerUpdateData['payment_verified_at'] = $offer->payment_verified_at ?? now();
            }

            $offer->update($offerUpdateData);

            return $offer->fresh(['trialClass', 'targetSchoolClass']);
        });
    }

    /**
     * Konversi Final (setelah Kontrak Siswa ditandatangani & diunggah):
     * Mendaftarkan calon siswa ke Buku Induk Siswa Aktif dan menerbitkan Invoice / Kas.
     */
    public function convertDealToStudent(TrialClassOffer $offer, array $placementData, ?int $userId = null): Student
    {
        return DB::transaction(function () use ($offer, $placementData, $userId) {
            if ($offer->converted_student_id && $offer->convertedStudent) {
                return $offer->convertedStudent;
            }

            $trialClass = $offer->trialClass;

            // 1. Buat record Siswa Aktif di Buku Induk
            $currentYear = date('Y');
            $randomCode = sprintf('%04d', rand(100, 9999));
            $nis = $placementData['nis'] ?? ($currentYear . $randomCode);
            $nisn = $placementData['nisn'] ?? (string) rand(1000000000, 9999999999);

            $student = Student::create([
                'name' => $trialClass->student_name,
                'gender' => $trialClass->gender,
                'birth_date' => $trialClass->birth_date,
                'learning_type' => $trialClass->learning_type,
                'status' => 'aktif',
                'current_class_id' => $placementData['school_class_id'] ?? $offer->target_school_class_id ?? null,
                'admission_date' => now()->toDateString(),
                'nis' => $nis,
                'nisn' => $nisn,
                'father_name' => $trialClass->parent_name,
                'father_phone' => $trialClass->parent_phone,
                'phone' => $trialClass->parent_phone,
                'email' => $trialClass->parent_email,
                'medical_history' => $trialClass->child_interests_notes,
            ]);

            // 2. Terbitkan Invoice Otomatis Berdasarkan Kesepakatan Negosiasi
            $dueDay = (int) $this->settingService->get('finance_due_date_day', 10);
            $currentPeriod = date('Y-m');
            $today = now()->toDateString();
            $dueDateMonthly = date('Y-m-') . str_pad((string) min(28, max(1, $dueDay)), 2, '0', STR_PAD_LEFT);

            $paidItems = (array) ($placementData['paid_items'] ?? $offer->verified_paid_items ?? []);

            $shouldPayInvoice = function(string $key, string $title) use ($paidItems): bool {
                if (empty($paidItems)) {
                    return false;
                }
                return in_array($key, $paidItems) || in_array($title, $paidItems);
            };

            $processPayment = function(StudentInvoice $invoice) use ($placementData, $offer, $userId, $today) {
                $this->billingService->recordPayment($invoice, [
                    'payment_date' => $today,
                    'amount' => $invoice->total_amount,
                    'payment_method' => $placementData['payment_method'] ?? $offer->pending_payment_method ?? 'transfer_bank',
                    'receipt_file' => $placementData['payment_receipt_path'] ?? $offer->payment_receipt_path ?? null,
                    'notes' => "Pelunasan awal konfirmasi deal trial class ({$offer->offer_number})" . (!empty($placementData['payment_notes']) ? " - " . $placementData['payment_notes'] : ''),
                ], $userId);
            };

            $customItems = $offer->custom_fee_items;

            if (!empty($customItems) && is_array($customItems)) {
                // Item yang eligible dicicil vs item non-cicilan
                $installmentItems = [];
                $nonInstallmentItems = [];

                foreach ($customItems as $item) {
                    if (!empty($item['installment_eligible']) || ($item['type'] ?? '') === 'entrance_fee') {
                        $installmentItems[] = $item;
                    } else {
                        $nonInstallmentItems[] = $item;
                    }
                }

                // Terbitkan invoice untuk item cicilan
                if (!empty($installmentItems)) {
                    $firstInstallmentItem = $installmentItems[0];
                    $installmentTargetAccount = $firstInstallmentItem['cash_account_id'] ?? null;
                    $installmentTargetIncome = $firstInstallmentItem['income_category_id'] ?? null;
                    $installmentFeeTariffId = $firstInstallmentItem['fee_tariff_id'] ?? null;

                    if ($offer->installment_count > 1 && !empty($offer->installment_details)) {
                        // Terbitkan beberapa invoice cicilan bertahap
                        foreach ($offer->installment_details as $term) {
                            $inv = $this->billingService->createInvoice([
                                'student_id' => $student->id,
                                'academic_year_id' => $trialClass->academic_year_id,
                                'fee_tariff_id' => $installmentFeeTariffId,
                                'cash_account_id' => $installmentTargetAccount,
                                'income_category_id' => $installmentTargetIncome,
                                'title' => "Biaya Masuk ({$term['name']})",
                                'period' => $currentPeriod,
                                'invoice_date' => $today,
                                'due_date' => $term['due_date'],
                                'total_amount' => $term['amount'],
                                'notes' => "Invoice cicilan kesepakatan trial class {$offer->offer_number}",
                            ]);

                            $termKey = 'installment_' . ($term['term'] ?? '');
                            if ($shouldPayInvoice($termKey, $inv->title)) {
                                $processPayment($inv);
                            }
                        }
                    } else {
                        // Lunas tunai untuk item-item cicilan
                        foreach ($installmentItems as $item) {
                            $netAmount = (float) ($item['final_amount'] ?? max(0, $item['amount'] - $item['discount']));
                            if ($netAmount > 0) {
                                $inv = $this->billingService->createInvoice([
                                    'student_id' => $student->id,
                                    'academic_year_id' => $trialClass->academic_year_id,
                                    'fee_tariff_id' => $item['fee_tariff_id'] ?? null,
                                    'cash_account_id' => $item['cash_account_id'] ?? null,
                                    'income_category_id' => $item['income_category_id'] ?? null,
                                    'title' => $item['name'],
                                    'period' => $currentPeriod,
                                    'invoice_date' => $today,
                                    'due_date' => date('Y-m-d', strtotime('+7 days')),
                                    'total_amount' => $netAmount,
                                    'notes' => "Invoice kesepakatan trial class {$offer->offer_number}",
                                ]);

                                $itemKey = $item['id'] ?? ('item_' . ($item['name'] ?? ''));
                                if ($shouldPayInvoice($itemKey, $inv->title) || in_array($item['id'] ?? '', $paidItems)) {
                                    $processPayment($inv);
                                }
                            }
                        }
                    }
                }

                // Terbitkan invoice untuk item non-cicilan (SPP, Seragam, Buku, dll)
                foreach ($nonInstallmentItems as $item) {
                    $netAmount = (float) ($item['final_amount'] ?? max(0, $item['amount'] - $item['discount']));
                    if ($netAmount > 0) {
                        $isMonthly = ($item['type'] ?? '') === 'spp_bulanan' || ($item['billing_type'] ?? '') === 'bulanan';
                        $dueDate = $isMonthly ? $dueDateMonthly : date('Y-m-d', strtotime('+14 days'));

                        $inv = $this->billingService->createInvoice([
                            'student_id' => $student->id,
                            'academic_year_id' => $trialClass->academic_year_id,
                            'fee_tariff_id' => $item['fee_tariff_id'] ?? null,
                            'cash_account_id' => $item['cash_account_id'] ?? null,
                            'income_category_id' => $item['income_category_id'] ?? null,
                            'title' => $item['name'],
                            'period' => $currentPeriod,
                            'invoice_date' => $today,
                            'due_date' => $dueDate,
                            'total_amount' => $netAmount,
                            'notes' => "Invoice {$item['name']} via penawaran {$offer->offer_number}",
                        ]);

                        $itemKey = $item['id'] ?? ('item_' . ($item['name'] ?? ''));
                        if ($shouldPayInvoice($itemKey, $inv->title) || in_array($item['id'] ?? '', $paidItems)) {
                            $processPayment($inv);
                        }
                    }
                }
            } else {
                // Fallback Legacy Flow:
                // A. Uang Pangkal
                $netEntrance = max(0, $offer->negotiated_entrance_fee - $offer->discount_amount);
                if ($netEntrance > 0) {
                    if ($offer->installment_count > 1 && !empty($offer->installment_details)) {
                        foreach ($offer->installment_details as $item) {
                            $inv = $this->billingService->createInvoice([
                                'student_id' => $student->id,
                                'academic_year_id' => $trialClass->academic_year_id,
                                'title' => "Uang Pangkal ({$item['name']})",
                                'period' => $currentPeriod,
                                'invoice_date' => $today,
                                'due_date' => $item['due_date'],
                                'total_amount' => $item['amount'],
                                'notes' => "Invoice cicilan uang pangkal kesepakatan trial class {$offer->offer_number}",
                            ]);

                            $termKey = 'installment_' . ($item['term'] ?? '');
                            if ($shouldPayInvoice($termKey, $inv->title)) {
                                $processPayment($inv);
                            }
                        }
                    } else {
                        $inv = $this->billingService->createInvoice([
                            'student_id' => $student->id,
                            'academic_year_id' => $trialClass->academic_year_id,
                            'title' => 'Uang Pangkal / Biaya Masuk',
                            'period' => $currentPeriod,
                            'invoice_date' => $today,
                            'due_date' => date('Y-m-d', strtotime('+7 days')),
                            'total_amount' => $netEntrance,
                            'notes' => "Invoice uang pangkal lunas kesepakatan trial class {$offer->offer_number}",
                        ]);

                        if ($shouldPayInvoice('entrance_fee', $inv->title)) {
                            $processPayment($inv);
                        }
                    }
                }

                // B. SPP Bulan Pertama
                if ($offer->negotiated_monthly_spp > 0) {
                    $inv = $this->billingService->createInvoice([
                        'student_id' => $student->id,
                        'academic_year_id' => $trialClass->academic_year_id,
                        'title' => "SPP Bulan {$currentPeriod}",
                        'period' => $currentPeriod,
                        'invoice_date' => $today,
                        'due_date' => $dueDateMonthly,
                        'total_amount' => $offer->negotiated_monthly_spp,
                        'notes' => "Tagihan SPP perdana siswa baru via penawaran {$offer->offer_number}",
                    ]);

                    if ($shouldPayInvoice('spp', $inv->title)) {
                        $processPayment($inv);
                    }
                }

                // C. Biaya Seragam & Buku (jika ada)
                if ($offer->standard_uniform_book_fee > 0) {
                    $inv = $this->billingService->createInvoice([
                        'student_id' => $student->id,
                        'academic_year_id' => $trialClass->academic_year_id,
                        'title' => 'Paket Seragam & Modul Buku Belajar',
                        'period' => $currentPeriod,
                        'invoice_date' => $today,
                        'due_date' => date('Y-m-d', strtotime('+14 days')),
                        'total_amount' => $offer->standard_uniform_book_fee,
                        'notes' => "Biaya perlengkapan siswa baru",
                    ]);

                    if ($shouldPayInvoice('uniform_book', $inv->title)) {
                        $processPayment($inv);
                    }
                }
            }

            // 3. Update status offer & trial class
            $offerUpdateData = [
                'negotiation_status' => 'deal_disetujui',
                'deal_date' => $today,
                'converted_student_id' => $student->id,
            ];

            if (!empty($placementData['contract_file_path'])) {
                $offerUpdateData['contract_file_path'] = $placementData['contract_file_path'];
                $offerUpdateData['contract_signed_at'] = now();
            }

            if (!empty($placementData['student_contract_file_path'])) {
                $offerUpdateData['student_contract_file_path'] = $placementData['student_contract_file_path'];
                $offerUpdateData['student_contract_signed_at'] = now();
                $offerUpdateData['student_contract_status'] = 'ditandatangani';
            }

            if (!empty($placementData['payment_receipt_paths'])) {
                $offerUpdateData['payment_receipt_paths'] = array_values((array) $placementData['payment_receipt_paths']);
                $offerUpdateData['payment_receipt_path'] = $placementData['payment_receipt_paths'][0] ?? null;
            } elseif (!empty($placementData['payment_receipt_path'])) {
                $offerUpdateData['payment_receipt_path'] = $placementData['payment_receipt_path'];
                $offerUpdateData['payment_receipt_paths'] = [$placementData['payment_receipt_path']];
            }

            if (!empty($placementData['payment_notes'])) {
                $offerUpdateData['initial_payment_notes'] = $placementData['payment_notes'];
            }

            if (!empty($paidItems)) {
                $offerUpdateData['verified_paid_items'] = array_values($paidItems);
                $offerUpdateData['payment_verification_status'] = count($paidItems) >= count($offer->payable_items) ? 'lunas' : 'sebagian_lunas';
                $offerUpdateData['payment_verified_at'] = now();
            }

            $offer->update($offerUpdateData);

            $trialClass->update([
                'status' => 'selesai',
            ]);

            return $student;
        });
    }
}
