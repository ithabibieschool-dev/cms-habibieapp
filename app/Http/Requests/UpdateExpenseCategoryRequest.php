<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateExpenseCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $category = $this->route('expenseCategory') ?? $this->route('expense_category');
        $categoryId = $category instanceof \App\Models\ExpenseCategory ? $category->id : $category;

        return [
            'code' => ['required', 'string', 'max:30', Rule::unique('expense_categories', 'code')->ignore($categoryId)],
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', Rule::in(['operasional', 'modal_aset', 'gaji_honor', 'kegiatan_siswa', 'lain_lain'])],
            'default_cash_account_id' => ['nullable', 'exists:cash_accounts,id'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    public function attributes(): array
    {
        return [
            'code' => 'Kode Pos Pengeluaran',
            'name' => 'Nama Pos Pengeluaran',
            'type' => 'Tipe Beban',
            'default_cash_account_id' => 'Rekening Kas Sumber',
            'description' => 'Deskripsi Keterangan',
        ];
    }
}
