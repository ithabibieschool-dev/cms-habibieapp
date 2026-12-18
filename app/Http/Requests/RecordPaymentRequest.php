<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RecordPaymentRequest extends FormRequest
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
            'amount' => ['required', 'numeric', 'min:1000'],
            'payment_date' => ['required', 'date'],
            'payment_method' => ['required', 'string', Rule::in(['tunai', 'transfer_bank', 'qris', 'lainnya'])],
            'reference_number' => ['nullable', 'string', 'max:100'],
            'receipt_file' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * Custom attribute names for validation errors.
     */
    public function attributes(): array
    {
        return [
            'amount' => 'Nominal Pembayaran',
            'payment_date' => 'Tanggal Pembayaran',
            'payment_method' => 'Metode Pembayaran',
            'reference_number' => 'Nomor Referensi Transaksi',
            'receipt_file' => 'Bukti Pembayaran',
            'notes' => 'Catatan Transaksi',
        ];
    }
}
