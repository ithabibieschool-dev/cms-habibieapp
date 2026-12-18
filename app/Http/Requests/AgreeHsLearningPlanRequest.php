<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AgreeHsLearningPlanRequest extends FormRequest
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
            'parent_agreement_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
