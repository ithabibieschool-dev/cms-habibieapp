<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreGradeLevelRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:100'],
            'level_number' => ['required', 'integer', 'min:0', 'max:99', 'unique:grade_levels,level_number'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama jenjang/tingkat wajib diisi.',
            'level_number.required' => 'Nomor tingkat/urutan wajib diisi.',
            'level_number.unique' => 'Nomor tingkat/urutan sudah terdaftar.',
            'level_number.min' => 'Nomor tingkat minimal 0.',
        ];
    }
}
