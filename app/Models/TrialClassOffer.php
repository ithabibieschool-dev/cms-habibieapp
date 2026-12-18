<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TrialClassOffer extends Model
{
    use HasFactory;

    protected $table = 'trial_class_offers';

    protected $fillable = [
        'trial_class_id',
        'offer_number',
        'issue_date',
        'valid_until',
        'standard_entrance_fee',
        'standard_monthly_spp',
        'standard_uniform_book_fee',
        'custom_fee_items',
        'negotiated_entrance_fee',
        'negotiated_monthly_spp',
        'discount_amount',
        'discount_notes',
        'payment_scheme',
        'installment_count',
        'down_payment',
        'installment_start_month',
        'installment_due_day',
        'installment_details',
        'negotiation_status',
        'negotiation_notes',
        'deal_date',
        'contract_file_path',
        'contract_signed_at',
        'student_contract_status',
        'student_contract_file_path',
        'student_contract_signed_at',
        'payment_verification_status',
        'verified_paid_items',
        'payment_verified_at',
        'payment_receipt_path',
        'payment_receipt_paths',
        'initial_payment_notes',
        'pending_payment_method',
        'converted_student_id',
        'target_school_class_id',
        'created_by',
    ];

    protected $casts = [
        'issue_date' => 'date',
        'valid_until' => 'date',
        'deal_date' => 'date',
        'contract_signed_at' => 'datetime',
        'student_contract_signed_at' => 'datetime',
        'payment_verified_at' => 'datetime',
        'standard_entrance_fee' => 'float',
        'standard_monthly_spp' => 'float',
        'standard_uniform_book_fee' => 'float',
        'negotiated_entrance_fee' => 'float',
        'negotiated_monthly_spp' => 'float',
        'discount_amount' => 'float',
        'installment_count' => 'integer',
        'installment_due_day' => 'integer',
        'down_payment' => 'float',
        'installment_details' => 'array',
        'custom_fee_items' => 'array',
        'payment_receipt_paths' => 'array',
        'verified_paid_items' => 'array',
    ];

    public function getContractFileUrlAttribute(): ?string
    {
        return $this->contract_file_path ? asset('storage/' . $this->contract_file_path) : null;
    }

    public function getStudentContractFileUrlAttribute(): ?string
    {
        return $this->student_contract_file_path ? asset('storage/' . $this->student_contract_file_path) : null;
    }

    public function targetSchoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'target_school_class_id');
    }

    public function getPaymentReceiptUrlAttribute(): ?string
    {
        if ($this->payment_receipt_path) {
            return asset('storage/' . $this->payment_receipt_path);
        }
        if (!empty($this->payment_receipt_paths) && is_array($this->payment_receipt_paths)) {
            return asset('storage/' . $this->payment_receipt_paths[0]);
        }
        return null;
    }

    public function getPaymentReceiptUrlsAttribute(): array
    {
        $paths = $this->payment_receipt_paths;
        if (empty($paths) && $this->payment_receipt_path) {
            $paths = [$this->payment_receipt_path];
        }
        if (empty($paths) || !is_array($paths)) {
            return [];
        }
        return array_values(array_map(fn ($p) => asset('storage/' . $p), $paths));
    }

    /**
     * Relasi ke pendaftaran trial class induk.
     */
    public function trialClass(): BelongsTo
    {
        return $this->belongsTo(TrialClass::class, 'trial_class_id');
    }

    /**
     * Relasi ke siswa aktif setelah konversi deal.
     */
    public function convertedStudent(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'converted_student_id');
    }

    /**
     * Pembuat surat penawaran.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    protected $appends = [
        'contract_file_url',
        'student_contract_file_url',
        'payment_receipt_url',
        'payment_receipt_urls',
        'status',
        'payable_items',
        'nominal_uang_pangkal',
        'nominal_spp_bulanan',
        'nominal_uang_seragam',
        'nominal_uang_buku_modul',
        'nominal_uang_kegiatan',
        'discount_uang_pangkal',
        'discount_spp',
        'notes',
        'total_original',
        'total_discount',
        'total_final',
        'is_admission_payment_cleared',
    ];

    public function getStatusAttribute(): string
    {
        return $this->negotiation_status ?? 'draft';
    }

    public function getNominalUangPangkalAttribute(): float
    {
        return (float) ($this->negotiated_entrance_fee ?? $this->standard_entrance_fee ?? 0);
    }

    public function getNominalSppBulananAttribute(): float
    {
        return (float) ($this->negotiated_monthly_spp ?? $this->standard_monthly_spp ?? 0);
    }

    public function getNominalUangSeragamAttribute(): float
    {
        return (float) ($this->standard_uniform_book_fee ?? 0);
    }

    public function getNominalUangBukuModulAttribute(): float
    {
        return 0.0;
    }

    public function getNominalUangKegiatanAttribute(): float
    {
        return 0.0;
    }

    public function getDiscountUangPangkalAttribute(): float
    {
        return (float) ($this->discount_amount ?? 0);
    }

    public function getDiscountSppAttribute(): float
    {
        return 0.0;
    }

    public function getNotesAttribute(): ?string
    {
        return $this->negotiation_notes;
    }

    /**
     * Menghasilkan daftar seluruh item pembayaran (komponen biaya, termin cicilan, DP, SPP, seragam)
     * beserta status pelunasannya (is_paid).
     */
    public function getPayableItemsAttribute(): array
    {
        $items = [];
        $verifiedItems = (array) ($this->verified_paid_items ?? []);

        if (!empty($this->custom_fee_items) && is_array($this->custom_fee_items)) {
            $installmentItems = array_values(array_filter(
                $this->custom_fee_items,
                fn ($it) => !empty($it['installment_eligible']) || ($it['type'] ?? '') === 'entrance_fee'
            ));
            $nonInstallmentItems = array_values(array_filter(
                $this->custom_fee_items,
                fn ($it) => empty($it['installment_eligible']) && ($it['type'] ?? '') !== 'entrance_fee'
            ));

            if (!empty($installmentItems)) {
                if ($this->installment_count > 1 && !empty($this->installment_details)) {
                    foreach ($this->installment_details as $idx => $term) {
                        $termNum = $term['term'] ?? $term['installment_number'] ?? ($idx + 1);
                        $termKey = "installment_{$termNum}";
                        $termLabel = $term['name'] ?? $term['description'] ?? "Cicilan ke-{$termNum}";
                        $isDp = !empty($term['is_dp']);
                        $dueDate = $term['due_date'] ?? null;
                        $isFuture = !$isDp && !empty($dueDate) && \Carbon\Carbon::parse($dueDate)->endOfDay()->isFuture();

                        $items[] = [
                            'key' => $termKey,
                            'name' => $isDp ? $termLabel : "Biaya Masuk ({$termLabel})",
                            'amount' => (float) ($term['amount'] ?? 0),
                            'badge' => $isDp ? 'Uang Muka (DP)' : "Termin {$termNum}/{$this->installment_count}",
                            'subtext' => $dueDate ? ("Jatuh tempo: {$dueDate}" . ($isFuture ? ' (Mendatang)' : '')) : null,
                            'due_date' => $dueDate,
                            'is_dp' => $isDp,
                            'is_future' => $isFuture,
                            'is_required_for_admission' => !$isFuture,
                            'is_paid' => in_array($termKey, $verifiedItems) || in_array($termLabel, $verifiedItems),
                        ];
                    }
                } else {
                    foreach ($installmentItems as $it) {
                        $key = $it['id'] ?? ('item_' . ($it['name'] ?? ''));
                        $finalAmt = isset($it['final_amount']) ? (float) $it['final_amount'] : max(0, ((float) ($it['amount'] ?? 0)) - ((float) ($it['discount'] ?? 0)));
                        if ($finalAmt > 0) {
                            $items[] = [
                                'key' => $key,
                                'name' => $it['name'] ?? 'Uang Pangkal / Biaya Masuk',
                                'amount' => $finalAmt,
                                'badge' => 'Biaya Masuk / Pangkal',
                                'subtext' => ((float) ($it['discount'] ?? 0)) > 0 ? 'Diskon: Rp ' . number_format((float) $it['discount'], 0, ',', '.') : null,
                                'due_date' => null,
                                'is_dp' => false,
                                'is_future' => false,
                                'is_required_for_admission' => true,
                                'is_paid' => in_array($key, $verifiedItems) || in_array($it['name'] ?? '', $verifiedItems),
                            ];
                        }
                    }
                }
            }

            foreach ($nonInstallmentItems as $it) {
                $key = $it['id'] ?? ('item_' . ($it['name'] ?? ''));
                $finalAmt = isset($it['final_amount']) ? (float) $it['final_amount'] : max(0, ((float) ($it['amount'] ?? 0)) - ((float) ($it['discount'] ?? 0)));
                if ($finalAmt > 0) {
                    $items[] = [
                        'key' => $key,
                        'name' => $it['name'] ?? 'Komponen Biaya',
                        'amount' => $finalAmt,
                        'badge' => ($it['type'] ?? '') === 'spp_bulanan' ? 'SPP Perdana' : 'Biaya Tambahan',
                        'subtext' => ((float) ($it['discount'] ?? 0)) > 0 ? 'Diskon: Rp ' . number_format((float) $it['discount'], 0, ',', '.') : null,
                        'due_date' => null,
                        'is_dp' => false,
                        'is_future' => false,
                        'is_required_for_admission' => true,
                        'is_paid' => in_array($key, $verifiedItems) || in_array($it['name'] ?? '', $verifiedItems),
                    ];
                }
            }
        } else {
            // Fallback skema standar
            $netEntrance = max(0, $this->negotiated_entrance_fee - $this->discount_amount);
            if ($netEntrance > 0) {
                if ($this->installment_count > 1 && !empty($this->installment_details)) {
                    foreach ($this->installment_details as $idx => $term) {
                        $termNum = $term['term'] ?? $term['installment_number'] ?? ($idx + 1);
                        $termKey = "installment_{$termNum}";
                        $termLabel = $term['name'] ?? $term['description'] ?? "Cicilan ke-{$termNum}";
                        $isDp = !empty($term['is_dp']);
                        $dueDate = $term['due_date'] ?? null;
                        $isFuture = !$isDp && !empty($dueDate) && \Carbon\Carbon::parse($dueDate)->endOfDay()->isFuture();

                        $items[] = [
                            'key' => $termKey,
                            'name' => $isDp ? $termLabel : "Uang Pangkal ({$termLabel})",
                            'amount' => (float) ($term['amount'] ?? 0),
                            'badge' => $isDp ? 'Uang Muka (DP)' : "Termin {$termNum}/{$this->installment_count}",
                            'subtext' => $dueDate ? ("Jatuh tempo: {$dueDate}" . ($isFuture ? ' (Mendatang)' : '')) : null,
                            'due_date' => $dueDate,
                            'is_dp' => $isDp,
                            'is_future' => $isFuture,
                            'is_required_for_admission' => !$isFuture,
                            'is_paid' => in_array($termKey, $verifiedItems) || in_array($termLabel, $verifiedItems),
                        ];
                    }
                } else {
                    $items[] = [
                        'key' => 'entrance_fee',
                        'name' => 'Uang Pangkal / Biaya Masuk',
                        'amount' => $netEntrance,
                        'badge' => 'Uang Pangkal',
                        'subtext' => null,
                        'due_date' => null,
                        'is_dp' => false,
                        'is_future' => false,
                        'is_required_for_admission' => true,
                        'is_paid' => in_array('entrance_fee', $verifiedItems),
                    ];
                }
            }

            if ($this->negotiated_monthly_spp > 0) {
                $items[] = [
                    'key' => 'spp',
                    'name' => 'SPP Bulan Pertama',
                    'amount' => (float) $this->negotiated_monthly_spp,
                    'badge' => 'SPP Siswa',
                    'subtext' => null,
                    'due_date' => null,
                    'is_dp' => false,
                    'is_future' => false,
                    'is_required_for_admission' => true,
                    'is_paid' => in_array('spp', $verifiedItems),
                ];
            }

            if ($this->standard_uniform_book_fee > 0) {
                $items[] = [
                    'key' => 'uniform_book',
                    'name' => 'Paket Seragam & Modul Buku Belajar',
                    'amount' => (float) $this->standard_uniform_book_fee,
                    'badge' => 'Perlengkapan',
                    'subtext' => null,
                    'due_date' => null,
                    'is_dp' => false,
                    'is_future' => false,
                    'is_required_for_admission' => true,
                    'is_paid' => in_array('uniform_book', $verifiedItems),
                ];
            }
        }

        return $items;
    }

    /**
     * Mengecek apakah semua item pembayaran yang menjadi syarat penerimaan siswa sudah lunas.
     * Item cicilan yang belum jatuh tempo di masa mendatang tidak menggugurkan syarat penerimaan.
     */
    public function getIsAdmissionPaymentClearedAttribute(): bool
    {
        $items = $this->payable_items;
        $requiredItems = array_filter($items, fn ($it) => !empty($it['is_required_for_admission']));
        if (empty($requiredItems)) {
            return false;
        }
        foreach ($requiredItems as $it) {
            if (empty($it['is_paid'])) {
                return false;
            }
        }
        return true;
    }

    public function getTotalOriginalAttribute(): float
    {
        return $this->getStandardTotalAttribute();
    }

    public function getTotalDiscountAttribute(): float
    {
        if (!empty($this->custom_fee_items) && is_array($this->custom_fee_items)) {
            return (float) array_reduce($this->custom_fee_items, function ($carry, $item) {
                return $carry + (float) ($item['discount'] ?? 0);
            }, 0.0);
        }

        return (float) ($this->discount_amount ?? 0);
    }

    public function getTotalFinalAttribute(): float
    {
        return $this->getNegotiatedTotalAttribute();
    }

    /**
     * Total biaya penawaran standar.
     */
    public function getStandardTotalAttribute(): float
    {
        if (!empty($this->custom_fee_items) && is_array($this->custom_fee_items)) {
            return (float) array_reduce($this->custom_fee_items, function ($carry, $item) {
                return $carry + (float) ($item['amount'] ?? 0);
            }, 0.0);
        }

        return (float) ($this->standard_entrance_fee + $this->standard_monthly_spp + $this->standard_uniform_book_fee);
    }

    /**
     * Total biaya yang telah disepakati setelah diskon.
     */
    public function getNegotiatedTotalAttribute(): float
    {
        if (!empty($this->custom_fee_items) && is_array($this->custom_fee_items)) {
            return (float) array_reduce($this->custom_fee_items, function ($carry, $item) {
                $amt = (float) ($item['amount'] ?? 0);
                $disc = (float) ($item['discount'] ?? 0);
                $final = isset($item['final_amount']) ? (float) $item['final_amount'] : max(0, $amt - $disc);
                return $carry + $final;
            }, 0.0);
        }

        return (float) (($this->negotiated_entrance_fee - $this->discount_amount) + $this->negotiated_monthly_spp + $this->standard_uniform_book_fee);
    }
}
