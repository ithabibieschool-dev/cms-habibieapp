<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SavePayrollSettingsRequest extends FormRequest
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
            'cash_account_id' => ['required', 'integer', 'exists:cash_accounts,id'],
            'expense_category_id' => ['required', 'integer', 'exists:expense_categories,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'cash_account_id.required' => 'Akun kas/bank sumber pencairan wajib dipilih.',
            'cash_account_id.exists' => 'Akun kas yang dipilih tidak valid.',
            'expense_category_id.required' => 'Pos kategori beban pengeluaran wajib dipilih.',
            'expense_category_id.exists' => 'Pos kategori beban tidak valid.',
        ];
    }
}
