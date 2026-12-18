<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSubjectCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $category = $this->route('category');
        $categoryId = is_object($category) ? $category->id : $category;
        $branchId = $this->input('school_branch_id', is_object($category) ? $category->school_branch_id : null);

        return [
            'school_branch_id' => ['sometimes', 'required', 'exists:school_branches,id'],
            'grade_level_id' => ['nullable', 'exists:grade_levels,id'],
            'curriculum_category_id' => ['nullable', 'exists:curriculum_categories,id'],
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:20',
                Rule::unique('subject_categories', 'code')
                    ->where(fn($q) => $q->where('school_branch_id', $branchId))
                    ->ignore($categoryId),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:500'],
            'order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}

