<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InterAccountLoan extends Model
{
    use HasFactory;

    protected $fillable = [
        'loan_number',
        'creditor_cash_account_id',
        'debtor_cash_account_id',
        'expense_category_id',
        'expense_transaction_id',
        'settlement_out_transaction_id',
        'settlement_in_transaction_id',
        'amount',
        'paid_amount',
        'loan_date',
        'settled_at',
        'status',
        'description',
        'created_by',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'loan_date' => 'date:Y-m-d',
        'settled_at' => 'date:Y-m-d',
    ];

    public function creditorAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class, 'creditor_cash_account_id');
    }

    public function debtorAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class, 'debtor_cash_account_id');
    }

    public function expenseCategory(): BelongsTo
    {
        return $this->belongsTo(ExpenseCategory::class, 'expense_category_id');
    }

    public function expenseTransaction(): BelongsTo
    {
        return $this->belongsTo(CashTransaction::class, 'expense_transaction_id');
    }

    public function settlementOutTransaction(): BelongsTo
    {
        return $this->belongsTo(CashTransaction::class, 'settlement_out_transaction_id');
    }

    public function settlementInTransaction(): BelongsTo
    {
        return $this->belongsTo(CashTransaction::class, 'settlement_in_transaction_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
