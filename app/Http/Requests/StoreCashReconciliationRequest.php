<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCashReconciliationRequest extends FormRequest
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
            'reconciliation_date' => ['required', 'date'],
            'actual_balance' => ['required', 'numeric', 'min:0'],
            'proof_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'cash_account_id.required' => 'Akun kas wajib dipilih.',
            'reconciliation_date.required' => 'Tanggal cut-off tutup buku wajib ditentukan.',
            'actual_balance.required' => 'Saldo riil fisik/rekening wajib diisi.',
            'proof_file.mimes' => 'Bukti saldo rekening harus berformat PDF, JPG, atau PNG.',
            'proof_file.max' => 'Ukuran berkas bukti tidak boleh melebihi 5 MB.',
        ];
    }
}
