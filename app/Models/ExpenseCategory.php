<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ExpenseCategory extends Model
{
    use HasFactory;

    protected $table = 'expense_categories';

    protected $fillable = [
        'code',
        'name',
        'type',
        'default_cash_account_id',
        'description',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Rekening kas / akun sumber default untuk pos pengeluaran ini.
     */
    public function defaultCashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class, 'default_cash_account_id');
    }

    /**
     * Transaksi kas keluar yang menggunakan kategori ini.
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(CashTransaction::class, 'expense_category_id');
    }

    /**
     * Rencana anggaran biaya untuk kategori ini.
     */
    public function budgetPlans(): HasMany
    {
        return $this->hasMany(BudgetPlan::class, 'expense_category_id');
    }
}
