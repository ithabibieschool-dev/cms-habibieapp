<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAssessmentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'subject_id' => ['required', 'exists:subjects,id'],
            'semester_id' => ['required', 'exists:semesters,id'],
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'parent_id' => ['nullable', 'integer', 'exists:assessments,id'],
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:formatif,sumatif'],
            'weight' => ['required', 'numeric', 'min:0', 'max:100'],
            'max_score' => ['required', 'numeric', 'min:1', 'max:1000'],
            'passing_score' => ['required', 'numeric', 'min:0', 'max:1000'],
            'date' => ['nullable', 'date_format:Y-m-d'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_attendance_synced' => ['nullable', 'boolean'],
            'drop_lowest_count' => ['nullable', 'integer', 'min:0', 'max:10'],
        ];
    }

    /**
     * Custom attribute names.
     */
    public function attributes(): array
    {
        return [
            'school_class_id' => 'kelas rombel',
            'subject_id' => 'mata pelajaran',
            'semester_id' => 'semester',
            'title' => 'judul asesmen / penilaian',
            'type' => 'tipe penilaian',
            'weight' => 'bobot penilaian (%)',
            'passing_score' => 'KKM / batas tuntas',
        ];
    }
}
