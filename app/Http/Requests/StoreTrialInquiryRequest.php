<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTrialInquiryRequest extends FormRequest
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
            'parent_name' => ['required', 'string', 'max:150'],
            'parent_phone' => ['required', 'string', 'max:30'],
            'parent_address' => ['required', 'string', 'max:500'],
            'parent_email' => ['nullable', 'email', 'max:100'],
            'student_name' => ['nullable', 'string', 'max:150'],
            'child_interests_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
