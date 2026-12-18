<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PrintStudentCardBatchRequest extends FormRequest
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
            'class_id' => ['required', 'exists:school_classes,id'],
        ];
    }
}
