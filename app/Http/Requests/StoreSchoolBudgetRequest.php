<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSchoolBudgetRequest extends FormRequest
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
            'id' => ['nullable', 'integer', 'exists:school_budgets,id'],
            'academic_year_id' => ['required', 'integer', 'exists:academic_years,id'],
            'expense_category_id' => ['required', 'integer', 'exists:expense_categories,id'],
            'title' => ['nullable', 'string', 'max:255'],
            'allocated_amount' => ['required', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'academic_year_id.required' => 'Tahun ajaran wajib dipilih.',
            'expense_category_id.required' => 'Pos belanja pengeluaran wajib dipilih.',
            'allocated_amount.required' => 'Nominal pagu anggaran wajib diisi.',
        ];
    }
}
