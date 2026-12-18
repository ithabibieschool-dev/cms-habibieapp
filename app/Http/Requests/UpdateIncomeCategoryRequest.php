<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateIncomeCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $category = $this->route('incomeCategory') ?? $this->route('income_category');
        $categoryId = $category instanceof \App\Models\IncomeCategory ? $category->id : $category;

        return [
            'code' => ['required', 'string', 'max:30', Rule::unique('income_categories', 'code')->ignore($categoryId)],
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', Rule::in(['spp_siswa', 'bos', 'hibah_donasi', 'unit_usaha', 'ppdb', 'lain_lain'])],
            'default_cash_account_id' => ['nullable', 'exists:cash_accounts,id'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    public function attributes(): array
    {
        return [
            'code' => 'Kode Pos Pemasukan',
            'name' => 'Nama Pos Pemasukan',
            'type' => 'Jenis Sumber Penerimaan',
            'default_cash_account_id' => 'Rekening Penampung Kas/Bank',
            'description' => 'Deskripsi Keterangan',
        ];
    }
}
