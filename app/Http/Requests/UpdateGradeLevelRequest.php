<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateGradeLevelRequest extends FormRequest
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
        $gradeLevel = $this->route('gradeLevel');

        return [
            'name' => ['required', 'string', 'max:100'],
            'level_number' => [
                'required',
                'integer',
                'min:0',
                'max:99',
                Rule::unique('grade_levels', 'level_number')->ignore($gradeLevel?->id),
            ],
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
        ];
    }
}
