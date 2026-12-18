<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCbtQuestionRequest extends FormRequest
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
            'question_type' => ['required', 'in:multiple_choice,multiple_answer,matching,essay'],
            'question_text' => ['required', 'string'],
            'options' => ['nullable', 'array'],
            'correct_answer' => ['nullable'],
            'points' => ['required', 'numeric', 'min:1', 'max:100'],
            'explanation' => ['nullable', 'string'],
        ];
    }
}
