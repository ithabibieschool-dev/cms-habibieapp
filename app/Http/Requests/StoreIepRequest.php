<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreIepRequest extends FormRequest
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
            'student_id' => 'required|exists:students,id',
            'academic_year_id' => 'nullable|exists:academic_years,id',
            'semester_id' => 'nullable|exists:semesters,id',
            'mentor_id' => 'nullable|exists:users,id',
            'learning_style' => 'required|in:visual,auditori,kinestetik,baca_tulis,campuran',
            'strengths' => 'nullable|string',
            'challenges' => 'nullable|string',
            'accommodations' => 'nullable|string',
            'curriculum_focus' => 'nullable|string|max:255',
            'status' => 'required|in:draft,aktif,ditinjau,selesai',
            'review_date' => 'nullable|date',
            'parent_notes' => 'nullable|string',
            'goals' => 'nullable|array',
            'goals.*.title' => 'required|string|max:255',
            'goals.*.category' => 'nullable|in:akademik,keterampilan_hidup,karakter_sosial,minat_bakat',
            'goals.*.subject_id' => 'nullable|exists:subjects,id',
            'goals.*.description' => 'nullable|string',
            'goals.*.target_date' => 'nullable|date',
            'goals.*.status' => 'nullable|in:belum_mulai,dalam_proses,tercapai,perlu_penyesuaian',
            'goals.*.evidence_notes' => 'nullable|string',
        ];
    }
}
