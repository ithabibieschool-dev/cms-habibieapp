<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateIepRequest extends FormRequest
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
        ];
    }
}
