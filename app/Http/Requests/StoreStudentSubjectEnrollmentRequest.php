<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentSubjectEnrollmentRequest extends FormRequest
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
            'enrollment_type' => ['required', 'in:cross_class,exempt'],
            'replaced_subject_id' => ['nullable', 'integer', 'exists:subjects,id'],
            'subject_id' => ['nullable', 'integer', 'exists:subjects,id', 'required_if:enrollment_type,cross_class'],
            'target_school_class_id' => ['nullable', 'integer', 'exists:school_classes,id', 'required_if:enrollment_type,cross_class'],
            'target_grade_level_id' => ['nullable', 'integer', 'exists:grade_levels,id'],
            'notes' => ['nullable', 'string', 'max:255'],
        ];
    }
}
