<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateReportCardSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'settings' => ['required', 'array'],
            'settings.national' => ['nullable', 'array'],
            'settings.national.default_paper_size' => ['nullable', 'string', 'in:A4,F4'],
            'settings.national.show_kkm' => ['nullable', 'boolean'],
            'settings.national.show_predicate' => ['nullable', 'boolean'],
            'settings.national.show_competence' => ['nullable', 'boolean'],
            'settings.national.show_extracurricular' => ['nullable', 'boolean'],
            'settings.national.show_attendance' => ['nullable', 'boolean'],
            'settings.school' => ['nullable', 'array'],
            'settings.school.default_paper_size' => ['nullable', 'string', 'in:A4,F4'],
            'settings.school.character_aspects' => ['nullable', 'array'],
            'settings.school.scale_options' => ['nullable', 'array'],
            'settings.school_identity' => ['nullable', 'array'],
        ];
    }
}

