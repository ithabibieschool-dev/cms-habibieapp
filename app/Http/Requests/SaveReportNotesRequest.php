<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveReportNotesRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'student_id' => ['required', 'exists:students,id'],
            'semester_id' => ['required', 'exists:semesters,id'],
            'homeroom_notes' => ['nullable', 'string', 'max:1000'],
            'character_notes' => ['nullable', 'string', 'max:1000'],
            'extra_curricular_notes' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', 'in:draft,published'],
            'format_type' => ['nullable', 'string', 'in:nasional,sekolah'],
            'paper_size' => ['nullable', 'string', 'in:A4,F4'],
            'issued_date' => ['nullable', 'date_format:Y-m-d'],
            'school_custom_data' => ['nullable', 'array'],
            'extracurricular_data' => ['nullable', 'array'],
            'attendance_data' => ['nullable', 'array'],
            'subject_grades' => ['nullable', 'array'],
            'subject_grades.*.subject_id' => ['required_with:subject_grades', 'integer'],
            'subject_grades.*.final_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'subject_grades.*.teacher_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'subject_grades.*.predicate' => ['nullable', 'string', 'max:5'],
            'subject_grades.*.competence_achieved' => ['nullable', 'string', 'max:1000'],
            'subject_grades.*.competence_improved' => ['nullable', 'string', 'max:1000'],
            'subject_grades.*.notes' => ['nullable', 'string', 'max:1000'],
            'subject_grades.*.homeroom_change_reason' => ['nullable', 'string', 'max:255'],
        ];
    }
}
