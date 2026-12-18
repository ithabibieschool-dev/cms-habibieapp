<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ConvertTrialDealRequest extends FormRequest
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
        $offer = $this->route('offer');
        $hasExistingContract = !empty($offer?->contract_file_path);

        return [
            'school_class_id' => ['nullable', 'exists:school_classes,id'],
            'class_id' => ['nullable', 'exists:school_classes,id'],
            'contract_file' => [$hasExistingContract ? 'nullable' : 'required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'paid_items' => ['nullable', 'array'],
            'paid_items.*' => ['string'],
            'payment_receipt_files' => ['nullable', 'array'],
            'payment_receipt_files.*' => ['file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'payment_receipt_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'payment_method' => ['nullable', 'string', 'in:tunai,transfer_bank'],
            'payment_notes' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'class_id.required' => 'Rombongan belajar (kelas) wajib dipilih.',
            'contract_file.required' => 'Surat kontrak / perjanjian pendidikan wajib diunggah.',
            'contract_file.file' => 'Berkas surat kontrak tidak valid.',
            'contract_file.mimes' => 'Format surat kontrak harus berupa PDF atau Gambar (JPG, PNG).',
            'contract_file.max' => 'Ukuran berkas surat kontrak maksimal 5 MB.',
            'payment_receipt_files.*.file' => 'Berkas bukti pembayaran tidak valid.',
            'payment_receipt_files.*.mimes' => 'Format bukti pembayaran harus berupa PDF atau Gambar (JPG, PNG).',
            'payment_receipt_files.*.max' => 'Ukuran setiap berkas bukti pembayaran maksimal 5 MB.',
            'payment_receipt_file.file' => 'Berkas bukti pembayaran tidak valid.',
            'payment_receipt_file.mimes' => 'Format bukti pembayaran harus berupa PDF atau Gambar (JPG, PNG).',
            'payment_receipt_file.max' => 'Ukuran berkas bukti pembayaran maksimal 5 MB.',
        ];
    }
}
