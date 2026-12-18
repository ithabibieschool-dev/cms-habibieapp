<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CashAccount extends Model
{
    use HasFactory;

    protected $table = 'cash_accounts';

    protected $fillable = [
        'name',
        'type',
        'bank_name',
        'account_number',
        'account_holder',
        'initial_balance',
        'current_balance',
        'is_active',
        'notes',
        'fund_pocket',
        'entity_scope',
    ];

    protected $casts = [
        'initial_balance' => 'float',
        'current_balance' => 'float',
        'is_active' => 'boolean',
    ];

    /**
     * Transaksi kas yang tercatat pada akun kas ini.
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(CashTransaction::class, 'cash_account_id');
    }

    /**
     * Pos kategori pengeluaran yang menggunakan akun kas ini sebagai sumber default.
     */
    public function expenseCategories(): HasMany
    {
        return $this->hasMany(ExpenseCategory::class, 'default_cash_account_id');
    }

    /**
     * Pos kategori pemasukan yang menggunakan akun kas ini sebagai rekening penampung default.
     */
    public function incomeCategories(): HasMany
    {
        return $this->hasMany(IncomeCategory::class, 'default_cash_account_id');
    }

    /**
     * Pos tarif tagihan yang menampung pemasukan ke akun kas ini.
     */
    public function feeTariffs(): HasMany
    {
        return $this->hasMany(FeeTariff::class, 'cash_account_id');
    }

    /**
     * Riwayat rekonsiliasi kas dan tutup buku pada akun ini.
     */
    public function reconciliations(): HasMany
    {
        return $this->hasMany(CashReconciliation::class, 'cash_account_id');
    }
}
