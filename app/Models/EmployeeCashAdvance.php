<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeCashAdvance extends Model
{
    use HasFactory;

    protected $table = 'employee_cash_advances';

    protected $fillable = [
        'employee_id',
        'advance_date',
        'amount',
        'remaining_amount',
        'monthly_deduction',
        'status',
        'cash_transaction_id',
        'notes',
        'approved_by',
    ];

    protected function casts(): array
    {
        return [
            'advance_date' => 'date:Y-m-d',
            'amount' => 'float',
            'remaining_amount' => 'float',
            'monthly_deduction' => 'float',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function cashTransaction(): BelongsTo
    {
        return $this->belongsTo(CashTransaction::class, 'cash_transaction_id');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
