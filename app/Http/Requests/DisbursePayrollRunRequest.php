<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DisbursePayrollRunRequest extends FormRequest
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
            'cash_account_id' => ['nullable', 'integer', 'exists:cash_accounts,id'],
            'expense_category_id' => ['nullable', 'integer', 'exists:expense_categories,id'],
            'payment_method' => ['required', 'in:tunai,transfer_bank,qris,lainnya'],
            'transaction_date' => ['required', 'date'],
            'slip_ids' => ['nullable', 'array'],
            'slip_ids.*' => ['integer', 'exists:payroll_slips,id'],
        ];
    }
}
