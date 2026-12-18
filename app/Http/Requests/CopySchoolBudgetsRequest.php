<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CopySchoolBudgetsRequest extends FormRequest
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
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'source_academic_year_id.required' => 'Tahun ajaran sumber wajib dipilih.',
            'target_academic_year_id.required' => 'Tahun ajaran tujuan wajib dipilih.',
            'target_academic_year_id.different' => 'Tahun ajaran tujuan harus berbeda dengan tahun ajaran sumber.',
        ];
    }
}
