<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveStudentHsCurriculumRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'academic_year_id' => ['required', 'integer', 'exists:academic_years,id'],
            'assignments' => ['present', 'array'],
            'assignments.*.curriculum_id' => ['required', 'integer', 'exists:curriculums,id'],
            'assignments.*.curriculum_category_id' => ['nullable', 'integer', 'exists:curriculum_categories,id'],
            'assignments.*.subject_category_id' => ['nullable', 'integer', 'exists:subject_categories,id'],
            'assignments.*.subject_id' => ['required', 'integer', 'distinct', 'exists:subjects,id'],
            'assignments.*.notes' => ['nullable', 'string', 'max:1000'],
            'assignments.*.topic_ids' => ['nullable', 'array'],
            'assignments.*.topic_ids.*' => ['integer', 'exists:subject_topics,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'assignments.*.subject_id.distinct' => 'Mata pelajaran tidak boleh duplikat dalam pemetaan siswa yang sama.',
        ];
    }
}
