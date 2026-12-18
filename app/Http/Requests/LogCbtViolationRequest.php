<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LogCbtViolationRequest extends FormRequest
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
            'violation_type' => ['required', 'string', 'max:50'],
            'details' => ['nullable', 'string', 'max:255'],
        ];
    }
}
