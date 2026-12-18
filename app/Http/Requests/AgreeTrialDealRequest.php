<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AgreeTrialDealRequest extends FormRequest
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
            'contract_file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'contract_file.required' => 'Surat penawaran / persetujuan orang tua wajib diunggah untuk konfirmasi kesepakatan (deal).',
            'contract_file.file' => 'Berkas surat persetujuan tidak valid.',
            'contract_file.mimes' => 'Format surat persetujuan harus berupa PDF atau Gambar (JPG, PNG).',
            'contract_file.max' => 'Ukuran berkas surat persetujuan maksimal 5 MB.',
        ];
    }
}
