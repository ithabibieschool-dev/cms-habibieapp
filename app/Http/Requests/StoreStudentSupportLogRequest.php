<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentSupportLogRequest extends FormRequest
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
            'observed_at' => ['required', 'date'],
            'focus_area' => ['required', 'string', 'max:100'],
            'observation_notes' => ['required', 'string'],
            'follow_up_plan' => ['nullable', 'string'],
            'mood_score' => ['required', 'integer', 'min:1', 'max:5'],
            'shared_with_parent' => ['boolean'],
        ];
    }
}
