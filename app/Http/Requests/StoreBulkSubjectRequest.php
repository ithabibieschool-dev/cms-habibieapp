<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBulkSubjectRequest extends FormRequest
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
            'school_branch_id' => ['nullable', 'exists:school_branches,id'],
            'subject_category_id' => ['nullable', 'exists:subject_categories,id'],
            'curriculum_id' => ['nullable', 'exists:curriculums,id'],
            'type' => ['required', 'string', 'max:64'],
            'hours_per_week' => ['nullable', 'integer', 'min:1', 'max:20'],
            'is_active' => ['boolean'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.school_class_id' => ['required', 'exists:school_classes,id'],
            'items.*.code' => ['required', 'string', 'max:30', 'distinct', 'unique:subjects,code'],
            'items.*.name' => ['required', 'string', 'max:100'],
            'items.*.order' => ['nullable', 'integer', 'min:0', 'max:999'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'items.required' => 'Pilih minimal satu kelas untuk digenerate.',
            'items.min' => 'Pilih minimal satu kelas untuk digenerate.',
            'items.*.code.required' => 'Kode mata pelajaran wajib diisi.',
            'items.*.code.distinct' => 'Kode mata pelajaran tidak boleh sama antar baris.',
            'items.*.code.unique' => 'Kode mata pelajaran sudah terdaftar di sistem.',
            'items.*.name.required' => 'Nama mata pelajaran wajib diisi.',
        ];
    }
}
