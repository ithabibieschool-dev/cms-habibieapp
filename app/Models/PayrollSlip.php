<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PayrollSlip extends Model
{
    use HasFactory;

    protected $table = 'payroll_slips';

    protected $fillable = [
        'payroll_run_id',
        'employee_id',
        'slip_number',
        'present_days',
        'late_days',
        'absent_days',
        'leave_days',
        'teaching_hours',
        'base_salary',
        'teaching_rate_per_hour',
        'teaching_honor_amount',
        'transport_allowance',
        'meal_allowance',
        'position_allowance',
        'other_allowance',
        'performance_bonus',
        'bonus_notes',
        'gross_amount',
        'late_deduction',
        'absent_deduction',
        'cash_advance_deduction',
        'bpjs_or_tax_deduction',
        'other_deduction',
        'deduction_notes',
        'total_deduction',
        'net_amount',
        'employee_snapshot',
        'cash_transaction_id',
        'paid_at',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'paid_at' => 'datetime',
            'present_days' => 'integer',
            'late_days' => 'integer',
            'absent_days' => 'integer',
            'leave_days' => 'integer',
            'teaching_hours' => 'float',
            'base_salary' => 'float',
            'teaching_rate_per_hour' => 'float',
            'teaching_honor_amount' => 'float',
            'transport_allowance' => 'float',
            'meal_allowance' => 'float',
            'position_allowance' => 'float',
            'other_allowance' => 'float',
            'performance_bonus' => 'float',
            'gross_amount' => 'float',
            'late_deduction' => 'float',
            'absent_deduction' => 'float',
            'cash_advance_deduction' => 'float',
            'bpjs_or_tax_deduction' => 'float',
            'other_deduction' => 'float',
            'total_deduction' => 'float',
            'net_amount' => 'float',
            'employee_snapshot' => 'array',
        ];
    }

    public function payrollRun(): BelongsTo
    {
        return $this->belongsTo(PayrollRun::class, 'payroll_run_id');
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function cashTransaction(): BelongsTo
    {
        return $this->belongsTo(CashTransaction::class, 'cash_transaction_id');
    }
}
