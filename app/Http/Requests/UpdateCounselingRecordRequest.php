<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCounselingRecordRequest extends FormRequest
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
            'type' => 'required|in:pelanggaran,prestasi,konseling',
            'category' => 'required|string|max:100',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'points' => 'nullable|integer|min:0',
            'action_taken' => 'nullable|string',
            'follow_up_notes' => 'nullable|string',
            'status' => 'required|in:terbuka,dalam_proses,selesai',
            'is_confidential' => 'nullable|boolean',
            'incident_date' => 'required|date',
        ];
    }
}
