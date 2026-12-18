<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class VerifyTrialPaymentRequest extends FormRequest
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
            'paid_items' => ['nullable', 'array'],
            'paid_items.*' => ['string'],
            'payment_receipt_files' => ['nullable', 'array'],
            'payment_receipt_files.*' => ['file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'payment_receipt_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'payment_method' => ['nullable', 'string', 'in:tunai,transfer_bank'],
            'payment_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'payment_receipt_files.*.file' => 'Berkas bukti pembayaran tidak valid.',
            'payment_receipt_files.*.mimes' => 'Format bukti pembayaran harus berupa PDF atau Gambar (JPG, PNG).',
            'payment_receipt_files.*.max' => 'Ukuran berkas bukti pembayaran maksimal 5 MB.',
        ];
    }
}
