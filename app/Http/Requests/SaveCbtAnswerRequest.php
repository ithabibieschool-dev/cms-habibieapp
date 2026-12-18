<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveCbtAnswerRequest extends FormRequest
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
            'cbt_question_id' => ['required', 'exists:cbt_questions,id'],
            'answer_value' => ['nullable'],
        ];
    }
}
