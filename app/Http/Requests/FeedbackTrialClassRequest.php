<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FeedbackTrialClassRequest extends FormRequest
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
            'teacher_notes' => ['nullable', 'string', 'max:2000'],
            'teacher_feedback_notes' => ['nullable', 'string', 'max:2000'],
            'recommendation' => ['nullable', 'string'],
            'observation_score' => ['nullable', 'numeric'],
            'status' => ['nullable', 'in:selesai,tidak_hadir,dibatalkan'],
        ];
    }
}
