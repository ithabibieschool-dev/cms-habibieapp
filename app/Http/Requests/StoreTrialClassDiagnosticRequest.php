<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTrialClassDiagnosticRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'diagnostics' => ['required', 'array', 'min:1'],
            'diagnostics.*.subject_id' => ['required', 'integer', 'exists:subjects,id'],
            'diagnostics.*.current_grade_level_id' => ['nullable', 'integer', 'exists:grade_levels,id'],
            'diagnostics.*.recommended_grade_level_id' => ['required', 'integer', 'exists:grade_levels,id'],
            'diagnostics.*.subject_topic_id' => ['required', 'integer', 'exists:subject_topics,id'],
            'diagnostics.*.current_topic_level_id' => ['required', 'integer', 'exists:topic_levels,id'],
            'diagnostics.*.recommended_topic_level_id' => ['required', 'integer', 'exists:topic_levels,id'],
            'diagnostics.*.diagnostic_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'diagnostics.*.observer_notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}

