<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStudentProjectRequest extends FormRequest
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
            'stage' => ['required', 'in:ideation,planning,execution,review,completed'],
            'progress_percent' => ['required', 'integer', 'min:0', 'max:100'],
            'deliverable_url' => ['nullable', 'string', 'max:500'],
            'mentor_feedback' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
