<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeePayrollConfig extends Model
{
    use HasFactory;

    protected $table = 'employee_payroll_configs';

    protected $fillable = [
        'employee_id',
        'base_salary',
        'teaching_rate_per_hour',
        'transport_allowance',
        'meal_allowance',
        'position_allowance',
        'other_allowance',
        'late_deduction_per_day',
        'absent_deduction_per_day',
        'bpjs_or_tax_deduction',
        'bank_name',
        'bank_account_number',
        'bank_account_holder',
    ];

    protected function casts(): array
    {
        return [
            'base_salary' => 'float',
            'teaching_rate_per_hour' => 'float',
            'transport_allowance' => 'float',
            'meal_allowance' => 'float',
            'position_allowance' => 'float',
            'other_allowance' => 'float',
            'late_deduction_per_day' => 'float',
            'absent_deduction_per_day' => 'float',
            'bpjs_or_tax_deduction' => 'float',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
