<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCashTransactionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'cash_account_id' => ['required', 'exists:cash_accounts,id'],
            'type' => ['required', 'in:in,out'],
            'expense_category_id' => [
                Rule::requiredIf(fn () => $this->type === 'out'),
                'nullable',
                'exists:expense_categories,id',
            ],
            'income_category_id' => [
                'nullable',
                'exists:income_categories,id',
            ],
            'source_type' => [
                'nullable',
                Rule::in([
                    'student_billing',
                    'operational',
                    'donation_grant',
                    'asset_purchase',
                    'payroll',
                    'other',
                ]),
            ],
            'transaction_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:1000'],
            'payment_method' => ['required', Rule::in(['tunai', 'transfer_bank', 'qris', 'lainnya'])],
            'recipient_or_payer' => ['nullable', 'string', 'max:150'],
            'reference_number' => ['nullable', 'string', 'max:100'],
            'description' => ['required', 'string', 'max:1000'],
            'receipt_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'], // Max 5MB
            'record_inter_account_loan' => ['nullable', 'boolean'],
            'debtor_cash_account_id' => ['nullable', 'exists:cash_accounts,id'],
        ];
    }

    /**
     * Custom attribute names for validation errors.
     */
    public function attributes(): array
    {
        return [
            'cash_account_id' => 'Akun Kas/Bank',
            'type' => 'Jenis Transaksi (Masuk/Keluar)',
            'expense_category_id' => 'Kategori Beban Pengeluaran',
            'income_category_id' => 'Pos Kategori Pemasukan',
            'source_type' => 'Sumber / Pos Transaksi',
            'transaction_date' => 'Tanggal Transaksi',
            'amount' => 'Nominal Uang',
            'payment_method' => 'Metode Pembayaran',
            'recipient_or_payer' => 'Pihak Penerima / Penyetor',
            'reference_number' => 'Nomor Bukti / Referensi',
            'description' => 'Keterangan Transaksi',
            'receipt_file' => 'Bukti Struk / Nota',
        ];
    }
}
