<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BatchSaveSubjectGradesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'school_class_id' => ['required', 'integer', 'exists:school_classes,id'],
            'subject_id' => ['required', 'integer', 'exists:subjects,id'],
            'semester_id' => ['required', 'integer', 'exists:semesters,id'],
            'grades' => ['required', 'array'],
            'grades.*.student_id' => ['required', 'integer', 'exists:students,id'],
            'grades.*.final_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'grades.*.predicate' => ['nullable', 'string', 'max:5'],
            'grades.*.competence_achieved' => ['nullable', 'string', 'max:1000'],
            'grades.*.competence_improved' => ['nullable', 'string', 'max:1000'],
            'grades.*.notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}

