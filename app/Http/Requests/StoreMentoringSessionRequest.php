<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMentoringSessionRequest extends FormRequest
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
            'mentor_id' => 'required|exists:users,id',
            'academic_year_id' => 'nullable|exists:academic_years,id',
            'title' => 'required|string|max:255',
            'session_date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'session_type' => 'required|in:daring,luring',
            'meeting_link' => 'nullable|url|max:255',
            'location' => 'nullable|string|max:255',
            'status' => 'required|in:dijadwalkan,berlangsung,selesai,dibatalkan',
            'student_notes' => 'nullable|string',
            'mentor_notes' => 'nullable|string',
            'action_items' => 'nullable|string',
        ];
    }
}
