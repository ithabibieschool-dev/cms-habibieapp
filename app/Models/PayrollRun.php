<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PayrollRun extends Model
{
    use HasFactory;

    protected $table = 'payroll_runs';

    protected $fillable = [
        'period_code',
        'month',
        'year',
        'period_start_date',
        'period_end_date',
        'status',
        'total_employees',
        'total_gross_amount',
        'total_deduction_amount',
        'total_net_amount',
        'cash_account_id',
        'expense_category_id',
        'cash_transaction_id',
        'processed_by',
        'paid_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'month' => 'integer',
            'year' => 'integer',
            'period_start_date' => 'date:Y-m-d',
            'period_end_date' => 'date:Y-m-d',
            'total_employees' => 'integer',
            'total_gross_amount' => 'float',
            'total_deduction_amount' => 'float',
            'total_net_amount' => 'float',
            'paid_at' => 'datetime',
        ];
    }

    public function slips(): HasMany
    {
        return $this->hasMany(PayrollSlip::class, 'payroll_run_id');
    }

    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class, 'cash_account_id');
    }

    public function expenseCategory(): BelongsTo
    {
        return $this->belongsTo(ExpenseCategory::class, 'expense_category_id');
    }

    public function cashTransaction(): BelongsTo
    {
        return $this->belongsTo(CashTransaction::class, 'cash_transaction_id');
    }

    public function processor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'processed_by');
    }

    protected $appends = [
        'paid_slips_count',
        'unpaid_slips_count',
        'total_paid_net_amount',
        'total_unpaid_net_amount',
    ];

    public function getPaidSlipsCountAttribute(): int
    {
        return $this->relationLoaded('slips')
            ? $this->slips->where('status', 'paid')->count()
            : $this->slips()->where('status', 'paid')->count();
    }

    public function getUnpaidSlipsCountAttribute(): int
    {
        return $this->relationLoaded('slips')
            ? $this->slips->where('status', '!=', 'paid')->count()
            : $this->slips()->where('status', '!=', 'paid')->count();
    }

    public function getTotalPaidNetAmountAttribute(): float
    {
        return round((float) ($this->relationLoaded('slips')
            ? $this->slips->where('status', 'paid')->sum('net_amount')
            : $this->slips()->where('status', 'paid')->sum('net_amount')), 2);
    }

    public function getTotalUnpaidNetAmountAttribute(): float
    {
        return round((float) ($this->relationLoaded('slips')
            ? $this->slips->where('status', '!=', 'paid')->sum('net_amount')
            : $this->slips()->where('status', '!=', 'paid')->sum('net_amount')), 2);
    }
}
