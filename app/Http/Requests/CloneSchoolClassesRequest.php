<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CloneSchoolClassesRequest extends FormRequest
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
            'source_academic_year_id' => ['required', 'integer', 'exists:academic_years,id'],
            'target_academic_year_id' => ['required', 'integer', 'exists:academic_years,id', 'different:source_academic_year_id'],
            'copy_homeroom_teacher' => ['boolean'],
            'on_duplicate' => ['nullable', 'in:skip,update'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'source_academic_year_id.required' => 'Pilih tahun ajaran asal.',
            'target_academic_year_id.required' => 'Pilih tahun ajaran tujuan.',
            'target_academic_year_id.different' => 'Tahun ajaran asal dan tujuan tidak boleh sama.',
        ];
    }
}
