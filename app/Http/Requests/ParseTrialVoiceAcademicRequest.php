<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ParseTrialVoiceAcademicRequest extends FormRequest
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
            'transcript' => ['required', 'string', 'max:5000'],
        ];
    }
}
