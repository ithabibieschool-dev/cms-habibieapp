<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentFuturePlanRequest extends FormRequest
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
            'career_goal' => ['required', 'string', 'max:255'],
            'interests_talents' => ['nullable', 'string'],
            'skill_targets' => ['nullable', 'string'],
            'short_term_action' => ['nullable', 'string'],
            'self_reflection' => ['nullable', 'string'],
        ];
    }
}
