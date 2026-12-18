<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSubjectRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $subjectId = $this->route('subject');

        return [
            'school_branch_id' => ['nullable', 'exists:school_branches,id'],
            'subject_category_id' => ['nullable', 'exists:subject_categories,id'],
            'curriculum_id' => ['nullable', 'exists:curriculums,id'],
            'code' => [
                'required',
                'string',
                'max:30',
                Rule::unique('subjects', 'code')->ignore($subjectId),
            ],
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', 'string', 'max:64'],
            'order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['boolean'],
            'grade_level_ids' => ['nullable', 'array'],
            'grade_level_ids.*' => ['exists:grade_levels,id'],
            'hours_per_week' => ['nullable', 'integer', 'min:1', 'max:20'],
        ];
    }

    /**
     * Custom messages.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'code.required' => 'Kode mata pelajaran wajib diisi.',
            'code.unique' => 'Kode mata pelajaran sudah digunakan.',
            'name.required' => 'Nama mata pelajaran wajib diisi.',
            'type.required' => 'Kategori tipe mata pelajaran wajib dipilih.',
            'type.in' => 'Kategori mata pelajaran tidak valid.',
        ];
    }
}
