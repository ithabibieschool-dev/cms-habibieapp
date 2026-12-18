<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SettleBulkInterAccountLoansRequest extends FormRequest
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
            'loan_ids' => ['required', 'array', 'min:1'],
            'loan_ids.*' => ['integer', 'exists:inter_account_loans,id'],
            'transaction_date' => ['nullable', 'date'],
            'payment_method' => ['nullable', 'string', 'in:transfer_bank,tunai'],
            'description' => ['nullable', 'string', 'max:500'],
            'receipt_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:4096'],
        ];
    }
}
