<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GenerateBulkInvoiceRequest extends FormRequest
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
            'fee_tariff_id' => ['required', 'exists:fee_tariffs,id'],
            'period' => ['required', 'string', 'max:20'], // contoh: 2026-10
            'invoice_date' => ['required', 'date'],
            'due_date' => ['required', 'date', 'after_or_equal:invoice_date'],
            'title' => ['nullable', 'string', 'max:255'],
            'amount' => ['nullable', 'numeric', 'min:0'],
            'learning_type' => ['nullable', 'string', Rule::in(['semua', 'reguler', 'homeschooling'])],
            'school_class_id' => ['nullable', 'exists:school_classes,id'],
        ];
    }

    /**
     * Custom attribute names for validation errors.
     */
    public function attributes(): array
    {
        return [
            'fee_tariff_id' => 'Pos Tarif Acuan',
            'period' => 'Periode Bulan/Tahun',
            'invoice_date' => 'Tanggal Tagihan',
            'due_date' => 'Tanggal Jatuh Tempo',
            'title' => 'Judul Tagihan',
            'amount' => 'Nominal Tagihan',
            'learning_type' => 'Target Jalur Belajar',
            'school_class_id' => 'Target Rombel Kelas',
        ];
    }
}
