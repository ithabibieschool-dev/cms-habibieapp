<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class InitiateStudentReRegistrationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('re_registration.manage') ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'from_academic_year_id' => ['required', 'integer', 'exists:academic_years,id'],
            'to_academic_year_id' => ['required', 'integer', 'exists:academic_years,id', 'different:from_academic_year_id'],
            'grade_level_id' => ['nullable', 'integer', 'exists:grade_levels,id'],
            'from_class_id' => ['nullable', 'integer', 'exists:school_classes,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'to_academic_year_id.different' => 'Tahun ajaran tujuan harus berbeda dengan tahun ajaran asal.',
        ];
    }
}
