<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CleanTeachingJournalVoiceRequest extends FormRequest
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
            'transcript' => ['required', 'string', 'max:2000'],
            'student_name' => ['nullable', 'string', 'max:150'],
            'achievement_tag' => ['nullable', 'in:paham_mandiri,perlu_bimbingan,sangat_aktif'],
        ];
    }
}
