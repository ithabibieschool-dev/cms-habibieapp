<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCurriculumCategoryRequest extends FormRequest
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
        $curriculumCategory = $this->route('curriculumCategory');

        return [
            'curriculum_id' => ['nullable', 'exists:curriculums,id'],
            'code' => ['required', 'string', 'max:30', Rule::unique('curriculum_categories', 'code')->ignore($curriculumCategory?->id)],
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:500'],
            'order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
