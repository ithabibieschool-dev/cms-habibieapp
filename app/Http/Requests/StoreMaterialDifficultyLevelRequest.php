<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMaterialDifficultyLevelRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'school_branch_id' => ['required', 'exists:school_branches,id'],
            'name' => ['required', 'string', 'max:100'],
            'code' => [
                'required',
                'string',
                'max:30',
                Rule::unique('material_difficulty_levels', 'code')->where(function ($query) {
                    return $query->where('school_branch_id', $this->input('school_branch_id'));
                }),
            ],
            'rank_order' => ['nullable', 'integer', 'min:1'],
            'color_badge' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}

