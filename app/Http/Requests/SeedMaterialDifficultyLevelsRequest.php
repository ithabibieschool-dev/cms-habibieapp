<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SeedMaterialDifficultyLevelsRequest extends FormRequest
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
            'school_branch_id' => ['required', 'exists:school_branches,id'],
        ];
    }
}
