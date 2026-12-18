<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSchoolClassRequest extends FormRequest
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
        $academicYearId = $this->input('academic_year_id');
        $classId = $this->route('class');

        return [
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'school_branch_id' => ['nullable', 'integer', 'exists:school_branches,id'],
            'grade_level_id' => ['nullable', 'exists:grade_levels,id'],
            'grade_level_ids' => ['required_without:grade_level_id', 'array', 'min:1'],
            'grade_level_ids.*' => ['integer', 'exists:grade_levels,id'],
            'homeroom_teacher_id' => ['nullable', 'exists:employees,id'],
            'name' => [
                'required',
                'string',
                'max:50',
                Rule::unique('school_classes', 'name')
                    ->where(fn ($query) => $query->where('academic_year_id', $academicYearId))
                    ->ignore($classId),
            ],
            'capacity' => ['required', 'integer', 'min:1', 'max:100'],
        ];
    }

    /**
     * Custom error messages.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'academic_year_id.required' => 'Tahun ajaran wajib dipilih.',
            'grade_level_ids.required_without' => 'Pilih minimal 1 tingkatan akademik untuk kelas ini.',
            'grade_level_ids.min' => 'Pilih minimal 1 tingkatan akademik untuk kelas ini.',
            'name.required' => 'Nama rombel/kelas wajib diisi.',
            'name.unique' => 'Nama kelas ini sudah ada pada tahun ajaran yang dipilih.',
            'capacity.required' => 'Kapasitas murid wajib diisi.',
            'capacity.min' => 'Kapasitas murid minimal 1.',
        ];
    }
}
