<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class GrantExamDispensationRequest extends FormRequest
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
            'dispensation_reason' => ['required', 'string', 'max:255'],
            'dispensation_target_date' => ['nullable', 'date'],
        ];
    }
}
