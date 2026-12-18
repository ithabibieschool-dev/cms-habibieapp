<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveCbtExamRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'subject_id' => ['required', 'exists:subjects,id'],
            'school_class_id' => ['nullable', 'exists:school_classes,id'],
            'semester_id' => ['required', 'exists:semesters,id'],
            'assessment_id' => ['nullable', 'exists:assessments,id'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:360'],
            'randomize_questions' => ['boolean'],
            'randomize_options' => ['boolean'],
            'max_tab_switches' => ['required', 'integer', 'min:0', 'max:20'],
            'require_fullscreen' => ['boolean'],
            'passing_score' => ['required', 'numeric', 'min:0', 'max:100'],
            'status' => ['required', 'in:draft,published,closed'],
            'token' => ['nullable', 'string', 'max:20'],
            'description' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
