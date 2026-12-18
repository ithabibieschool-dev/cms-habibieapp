<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TransferCashRequest extends FormRequest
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
            'from_cash_account_id' => ['required', 'integer', 'exists:cash_accounts,id'],
            'to_cash_account_id' => ['required', 'integer', 'exists:cash_accounts,id', 'different:from_cash_account_id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'transaction_date' => ['required', 'date'],
            'payment_method' => ['nullable', 'string', 'in:transfer_bank,tunai'],
            'description' => ['nullable', 'string', 'max:500'],
            'receipt_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:4096'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'from_cash_account_id' => 'Akun Asal',
            'to_cash_account_id' => 'Akun Tujuan',
            'amount' => 'Nominal Transfer',
            'transaction_date' => 'Tanggal Transfer',
        ];
    }
}
