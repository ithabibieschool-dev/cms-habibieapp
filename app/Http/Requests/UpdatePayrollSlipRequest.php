<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePayrollSlipRequest extends FormRequest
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
            'teaching_hours' => ['required', 'numeric', 'min:0'],
            'performance_bonus' => ['required', 'numeric', 'min:0'],
            'bonus_notes' => ['nullable', 'string', 'max:255'],
            'other_deduction' => ['required', 'numeric', 'min:0'],
            'deduction_notes' => ['nullable', 'string', 'max:255'],
        ];
    }
}
