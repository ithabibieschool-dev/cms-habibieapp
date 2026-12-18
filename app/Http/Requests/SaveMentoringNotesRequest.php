<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveMentoringNotesRequest extends FormRequest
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
            'status' => 'required|in:dijadwalkan,berlangsung,selesai,dibatalkan',
            'mentor_notes' => 'required|string',
            'action_items' => 'nullable|string',
        ];
    }
}
