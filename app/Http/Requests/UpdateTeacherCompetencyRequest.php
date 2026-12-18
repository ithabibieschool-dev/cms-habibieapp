<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTeacherCompetencyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'subject_ids' => ['nullable', 'array'],
            'subject_ids.*' => ['integer', 'exists:subjects,id'],
            'grade_level_ids' => ['nullable', 'array'],
            'grade_level_ids.*' => ['integer', 'exists:grade_levels,id'],
            'topic_level_ids' => ['nullable', 'array'],
            'topic_level_ids.*' => ['integer', 'exists:topic_levels,id'],
            'specialization_notes' => ['nullable', 'string', 'max:2000'],
            'teaching_styles' => ['nullable', 'array'],
            'teaching_styles.*' => ['string', 'max:50'],
            'max_student_capacity' => ['nullable', 'integer', 'min:1', 'max:100'],
        ];
    }
}

