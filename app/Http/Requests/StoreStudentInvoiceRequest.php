<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentInvoiceRequest extends FormRequest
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
            'student_id' => ['required', 'exists:students,id'],
            'fee_tariff_id' => ['nullable', 'exists:fee_tariffs,id'],
            'admission_fee_component_id' => ['nullable', 'exists:admission_fee_components,id'],
            'cash_account_id' => ['nullable', 'exists:cash_accounts,id'],
            'income_category_id' => ['nullable', 'exists:income_categories,id'],
            'academic_year_id' => ['nullable', 'exists:academic_years,id'],
            'title' => ['required', 'string', 'max:255'],
            'period' => ['nullable', 'string', 'max:20'],
            'period_end' => ['nullable', 'string', 'max:20'],
            'billing_cycle' => ['nullable', 'string', 'max:30'],
            'invoice_date' => ['required', 'date'],
            'due_date' => ['required', 'date', 'after_or_equal:invoice_date'],
            'total_amount' => ['required', 'numeric', 'min:1000'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'generate_until_end_of_year' => ['nullable', 'boolean'],
        ];
    }

    /**
     * Custom attribute names for validation errors.
     */
    public function attributes(): array
    {
        return [
            'student_id' => 'Siswa',
            'fee_tariff_id' => 'Pos Tarif',
            'academic_year_id' => 'Tahun Ajaran',
            'title' => 'Judul Tagihan',
            'period' => 'Periode Tagihan',
            'invoice_date' => 'Tanggal Tagihan',
            'due_date' => 'Tanggal Jatuh Tempo',
            'total_amount' => 'Total Nominal Tagihan',
            'notes' => 'Catatan',
        ];
    }
}
