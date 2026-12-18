<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReviewHsLearningPlanRequest extends FormRequest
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
            'wakasek_status' => ['required', 'in:approved,revision'],
            'wakasek_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
