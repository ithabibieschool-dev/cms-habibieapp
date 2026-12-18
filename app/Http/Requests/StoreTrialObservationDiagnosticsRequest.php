<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTrialObservationDiagnosticsRequest extends FormRequest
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
            'teacher_notes' => ['nullable', 'string', 'max:2500'],
            'teacher_feedback_notes' => ['nullable', 'string', 'max:2500'],
            'recommendation' => ['nullable', 'string', 'in:recommended,recommended_with_notes,not_recommended'],
            'observation_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'status' => ['nullable', 'string', 'in:terjadwal,hadir,selesai,tidak_hadir,dibatalkan'],
            'observation_sheet_data' => ['nullable', 'array'],
            'observation_document_path' => ['nullable', 'string', 'max:255'],
            'diagnostics' => ['nullable', 'array'],
            'diagnostics.*.subject_id' => ['required_with:diagnostics', 'integer', 'exists:subjects,id'],
            'diagnostics.*.current_grade_level_id' => ['nullable', 'integer', 'exists:grade_levels,id'],
            'diagnostics.*.recommended_grade_level_id' => ['required_with:diagnostics', 'integer', 'exists:grade_levels,id'],
            'diagnostics.*.subject_topic_id' => ['required_with:diagnostics', 'integer', 'exists:subject_topics,id'],
            'diagnostics.*.current_topic_level_id' => ['required_with:diagnostics', 'integer', 'exists:topic_levels,id'],
            'diagnostics.*.recommended_topic_level_id' => ['required_with:diagnostics', 'integer', 'exists:topic_levels,id'],
            'diagnostics.*.diagnostic_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'diagnostics.*.observer_notes' => ['nullable', 'string', 'max:1000'],
            'selected_employee_id' => ['nullable', 'integer', 'exists:employees,id'],
        ];
    }
}
