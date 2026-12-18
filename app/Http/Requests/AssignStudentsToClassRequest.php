<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AssignStudentsToClassRequest extends FormRequest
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
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['integer', 'exists:students,id'],
            'school_class_id' => ['nullable', 'integer', 'exists:school_classes,id'],
            'verified_obligations' => ['nullable', 'boolean'],
            'allow_dispensation' => ['nullable', 'boolean'],
            'dispensation_reason' => ['nullable', 'string', 'max:255'],
        ];
    }
}
