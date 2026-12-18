<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCashAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', Rule::in(['tunai', 'bank', 'dompet_digital'])],
            'bank_name' => ['nullable', 'string', 'max:50'],
            'account_number' => ['nullable', 'string', 'max:50'],
            'account_holder' => ['nullable', 'string', 'max:100'],
            'initial_balance' => ['required', 'numeric', 'min:0'],
            'fund_pocket' => ['nullable', Rule::in(['spp', 'uang_pangkal', 'uang_tahunan', 'operasional_umum'])],
            'entity_scope' => ['nullable', Rule::in(['yayasan', 'unit_pendukung'])],
            'notes' => ['nullable', 'string', 'max:500'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    public function attributes(): array
    {
        return [
            'name' => 'Nama Akun Kas/Bank',
            'type' => 'Jenis Akun',
            'bank_name' => 'Nama Bank',
            'account_number' => 'Nomor Rekening',
            'account_holder' => 'Atas Nama Rekening',
            'initial_balance' => 'Saldo Awal',
        ];
    }
}
