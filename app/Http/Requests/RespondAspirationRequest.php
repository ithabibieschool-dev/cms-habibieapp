<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RespondAspirationRequest extends FormRequest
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
            'status' => ['required', 'in:pending,in_review,resolved,rejected'],
            'admin_response' => ['required', 'string', 'max:3000'],
        ];
    }
}
