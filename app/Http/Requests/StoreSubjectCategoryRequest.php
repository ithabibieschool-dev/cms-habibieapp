<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSubjectCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'school_branch_id' => ['required', 'exists:school_branches,id'],
            'grade_level_id' => ['nullable', 'exists:grade_levels,id'],
            'curriculum_category_id' => ['nullable', 'exists:curriculum_categories,id'],
            'code' => [
                'required',
                'string',
                'max:20',
                Rule::unique('subject_categories', 'code')->where(function ($query) {
                    return $query->where('school_branch_id', $this->input('school_branch_id'));
                }),
            ],
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:500'],
            'order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}

