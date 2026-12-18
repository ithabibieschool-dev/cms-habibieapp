<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateInstitutionStructureRequest extends FormRequest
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
            'institution_structure_type' => ['required', 'in:single,multi_branch,school_and_tutoring,hybrid_group'],
            'allow_cross_branch_teaching' => ['boolean'],
            'allow_student_branch_transfer' => ['boolean'],
            'enable_branch_switcher' => ['boolean'],
            'default_branch_id' => ['nullable', 'integer', 'exists:school_branches,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'institution_structure_type.required' => 'Pilih model struktur institusi.',
        ];
    }
}
