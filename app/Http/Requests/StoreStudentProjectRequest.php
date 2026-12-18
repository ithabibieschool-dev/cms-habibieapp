<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentProjectRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'project_type' => ['required', 'in:personal,group'],
            'category' => ['nullable', 'string', 'max:60'],
            'description' => ['nullable', 'string'],
            'stage' => ['required', 'in:ideation,planning,execution,review,completed'],
            'progress_percent' => ['required', 'integer', 'min:0', 'max:100'],
            'deliverable_url' => ['nullable', 'string', 'max:500'],
            'due_date' => ['nullable', 'date'],
        ];
    }
}
