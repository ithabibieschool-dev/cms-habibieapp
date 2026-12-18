<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateFinanceSettingRequest extends FormRequest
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
            'finance_due_date_day' => ['required', 'integer', 'min:1', 'max:28'],
            'finance_invoice_prefix' => ['required', 'string', 'max:60'],
            'finance_receipt_prefix' => ['required', 'string', 'max:60'],
            'finance_treasurer_name' => ['required', 'string', 'max:150'],
            'finance_treasurer_nip' => ['nullable', 'string', 'max:50'],
            'finance_payment_instructions' => ['nullable', 'string', 'max:2000'],
            'finance_receipt_footer' => ['nullable', 'string', 'max:500'],
            'finance_bos_per_student_year' => ['required', 'numeric', 'min:0'],
            'finance_target_collection_rate' => ['required', 'integer', 'min:1', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'finance_due_date_day.required' => 'Tanggal jatuh tempo bulanan wajib diisi.',
            'finance_due_date_day.min' => 'Tanggal jatuh tempo minimal tanggal 1.',
            'finance_due_date_day.max' => 'Tanggal jatuh tempo maksimal tanggal 28.',
            'finance_invoice_prefix.required' => 'Format awalan nomor invoice wajib diisi.',
            'finance_receipt_prefix.required' => 'Format awalan nomor kuitansi wajib diisi.',
            'finance_treasurer_name.required' => 'Nama bendahara wajib diisi untuk tanda tangan resmi.',
            'finance_bos_per_student_year.required' => 'Estimasi dana BOS per siswa per tahun wajib diisi.',
            'finance_target_collection_rate.required' => 'Target kolektibilitas wajib diisi.',
        ];
    }
}
