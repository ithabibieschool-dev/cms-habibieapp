<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStudentLevelProgressRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'topic_level_id' => ['required', 'integer', 'exists:topic_levels,id'],
            'status' => ['required', 'in:belum_mulai,sedang_belajar,tuntas,remedial'],
            'mastery_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'employee_id' => ['nullable', 'integer', 'exists:employees,id'],
            'teacher_notes' => ['nullable', 'string', 'max:2000'],
            'started_at' => ['nullable', 'date'],
            'completed_at' => ['nullable', 'date'],
        ];
    }
}

