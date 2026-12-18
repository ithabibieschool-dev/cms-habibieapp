<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class IncomeCategory extends Model
{
    use HasFactory;

    protected $table = 'income_categories';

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
     * Rekening Penampung Default untuk pos pemasukan ini.
     */
    public function defaultCashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class, 'default_cash_account_id');
    }

    /**
     * Transaksi buku kas yang menggunakan pos pemasukan ini.
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(CashTransaction::class, 'income_category_id');
    }
}
