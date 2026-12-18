<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MarkAllStudentsPresentRequest extends FormRequest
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
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'date' => ['required', 'date_format:Y-m-d'],
            'attendance_type' => ['required', 'in:harian,mapel'],
            'subject_id' => ['nullable', 'exists:subjects,id'],
        ];
    }
}
