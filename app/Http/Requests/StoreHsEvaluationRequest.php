<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreHsEvaluationRequest extends FormRequest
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
            'student_id' => ['required', 'exists:students,id'],
            'hs_learning_plan_id' => ['nullable', 'exists:hs_learning_plans,id'],
            'evaluation_date' => ['required', 'date'],
            'subject_area' => ['required', 'string', 'max:150'],
            'cpa_stage' => ['nullable', 'in:concrete,pictorial,abstract'],
            'mastery_score' => ['nullable', 'integer', 'min:0', 'max:100'],
            'teacher_notes' => ['required', 'string'],
            'support_recommendation' => ['nullable', 'string'],
        ];
    }
}
