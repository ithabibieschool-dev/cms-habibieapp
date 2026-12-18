<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTeacherEvaluationRequest extends FormRequest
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
            'employee_id' => ['required', 'exists:employees,id'],
            'semester_id' => ['nullable', 'exists:semesters,id'],
            'evaluator_type' => ['required', 'in:student,parent'],
            'student_id' => ['nullable', 'exists:students,id'],
            'teaching_clarity_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'pedagogical_empathy_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'responsiveness_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'classroom_management_rating' => ['required', 'integer', 'min:1', 'max:5'],
            'feedback_text' => ['nullable', 'string', 'max:1000'],
            'is_anonymous' => ['boolean'],
        ];
    }
}
