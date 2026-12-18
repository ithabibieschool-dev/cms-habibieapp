<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class GradeCbtEssayRequest extends FormRequest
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
            'grades' => ['required', 'array', 'min:1'],
            'grades.*.cbt_question_id' => ['required', 'exists:cbt_questions,id'],
            'grades.*.points_earned' => ['required', 'numeric', 'min:0'],
            'grades.*.teacher_feedback' => ['nullable', 'string', 'max:500'],
        ];
    }
}
