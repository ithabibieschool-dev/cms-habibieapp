<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdmissionFeeComponent extends Model
{
    use HasFactory;

    protected $table = 'admission_fee_components';

    protected $fillable = [
        'code',
        'name',
        'fee_type',
        'default_amount',
        'billing_cycle',
        'billing_day',
        'due_day',
        'auto_generate',
        'installment_eligible',
        'income_category_id',
        'cash_account_id',
        'description',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'default_amount' => 'decimal:2',
        'billing_day' => 'integer',
        'due_day' => 'integer',
        'auto_generate' => 'boolean',
        'installment_eligible' => 'boolean',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Pos kategori pemasukan untuk komponen ini.
     */
    public function incomeCategory(): BelongsTo
    {
        return $this->belongsTo(IncomeCategory::class, 'income_category_id');
    }

    /**
     * Rekening kas/bank penampung untuk komponen ini.
     */
    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class, 'cash_account_id');
    }
}

