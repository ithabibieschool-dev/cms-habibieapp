<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentInvoice extends Model
{
    use HasFactory;

    protected $table = 'student_invoices';

    protected $fillable = [
        'student_id',
        'fee_tariff_id',
        'admission_fee_component_id',
        'extracurricular_id',
        'academic_year_id',
        'cash_account_id',
        'income_category_id',
        'invoice_number',
        'title',
        'period',
        'invoice_date',
        'due_date',
        'total_amount',
        'paid_amount',
        'remaining_amount',
        'status',
        'notes',
        'fund_pocket',
        'entity_scope',
        'late_fee_amount',
        'late_fee_applied_at',
    ];

    protected $casts = [
        'invoice_date' => 'date:Y-m-d',
        'due_date' => 'date:Y-m-d',
        'total_amount' => 'float',
        'paid_amount' => 'float',
        'remaining_amount' => 'float',
    ];

    /**
     * Siswa penerima tagihan.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Pos tarif acuan (opsional).
     */
    public function feeTariff(): BelongsTo
    {
        return $this->belongsTo(FeeTariff::class);
    }

    /**
     * Master komponen biaya acuan (opsional).
     */
    public function admissionFeeComponent(): BelongsTo
    {
        return $this->belongsTo(AdmissionFeeComponent::class);
    }

    /**
     * Klub ekstrakurikuler terkait (opsional).
     */
    public function extracurricular(): BelongsTo
    {
        return $this->belongsTo(Extracurricular::class);
    }

    /**
     * Rekening kas penampung tujuan pembayaran (opsional/override pos tarif).
     */
    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class);
    }

    /**
     * Pos kategori pemasukan kas (opsional/override pos tarif).
     */
    public function incomeCategory(): BelongsTo
    {
        return $this->belongsTo(IncomeCategory::class);
    }

    /**
     * Tahun ajaran tagihan.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * Transaksi pembayaran atas tagihan ini.
     */
    public function payments(): HasMany
    {
        return $this->hasMany(StudentPayment::class)->latest('payment_date');
    }

    /**
     * Cek apakah invoice sudah jatuh tempo dan belum lunas.
     */
    public function isOverdue(): bool
    {
        return $this->status !== 'lunas' && $this->status !== 'batal' && $this->due_date < now()->toDateString();
    }
}
