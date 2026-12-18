<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class CashTransaction extends Model
{
    use HasFactory;

    protected $table = 'cash_transactions';

    protected $fillable = [
        'transaction_number',
        'cash_account_id',
        'type',
        'expense_category_id',
        'income_category_id',
        'source_type',
        'student_payment_id',
        'transaction_date',
        'amount',
        'payment_method',
        'recipient_or_payer',
        'reference_number',
        'description',
        'receipt_file',
        'recorded_by',
        'fund_pocket',
        'entity_scope',
    ];

    protected $casts = [
        'transaction_date' => 'date:Y-m-d',
        'amount' => 'float',
    ];

    /**
     * Akun kas/bank yang digunakan dalam transaksi ini.
     */
    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class, 'cash_account_id');
    }

    /**
     * Kategori pengeluaran (jika transaksi kas keluar).
     */
    public function expenseCategory(): BelongsTo
    {
        return $this->belongsTo(ExpenseCategory::class, 'expense_category_id');
    }

    /**
     * Kategori penerimaan / pemasukan (jika transaksi kas masuk).
     */
    public function incomeCategory(): BelongsTo
    {
        return $this->belongsTo(IncomeCategory::class, 'income_category_id');
    }

    /**
     * Data pembayaran siswa (jika sumbernya adalah pelunasan tagihan SPP).
     */
    public function studentPayment(): BelongsTo
    {
        return $this->belongsTo(StudentPayment::class, 'student_payment_id');
    }

    /**
     * Staf atau bendahara yang mencatat transaksi.
     */
    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    /**
     * Catatan dana talangan / hutang-piutang antar akun yang terkait dengan transaksi ini.
     */
    public function interAccountLoan(): HasOne
    {
        return $this->hasOne(InterAccountLoan::class, 'expense_transaction_id');
    }
}
