<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreHsLearningPlanRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'target_competencies' => ['required', 'string'],
            'learning_method' => ['required', 'in:montessori,singapore_math,project_based,hybrid'],
            'singapore_math_cpa_stage' => ['nullable', 'in:concrete,pictorial,abstract'],
            'wakasek_status' => ['nullable', 'in:draft,submitted'],
        ];
    }
}
