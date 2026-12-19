<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveStudentHsActionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'academic_year_id' => ['required', 'integer', 'exists:academic_years,id'],
            'actions' => ['present', 'array'],
            'actions.*.hs_curriculum_assignment_id' => ['required', 'integer', 'exists:hs_curriculum_assignments,id'],
            'actions.*.modules' => ['nullable', 'array'],
            'actions.*.modules.*.subject_topic_id' => ['required', 'integer', 'exists:subject_topics,id'],
            'actions.*.modules.*.subject_topic_module_id' => ['required', 'integer', 'exists:subject_topic_modules,id'],
            'actions.*.modules.*.notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
