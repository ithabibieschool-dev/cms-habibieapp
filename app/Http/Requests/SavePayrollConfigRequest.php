<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SavePayrollConfigRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'employee_id' => ['required', 'integer', 'exists:employees,id'],
            'base_salary' => ['required', 'numeric', 'min:0'],
            'teaching_rate_per_hour' => ['required', 'numeric', 'min:0'],
            'transport_allowance' => ['nullable', 'numeric', 'min:0'],
            'meal_allowance' => ['nullable', 'numeric', 'min:0'],
            'position_allowance' => ['nullable', 'numeric', 'min:0'],
            'other_allowance' => ['nullable', 'numeric', 'min:0'],
            'late_deduction_per_day' => ['nullable', 'numeric', 'min:0'],
            'absent_deduction_per_day' => ['nullable', 'numeric', 'min:0'],
            'bpjs_or_tax_deduction' => ['nullable', 'numeric', 'min:0'],
            'bank_name' => ['nullable', 'string', 'max:50'],
            'bank_account_number' => ['nullable', 'string', 'max:50'],
            'bank_account_holder' => ['nullable', 'string', 'max:100'],
        ];
    }
}
