<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AssignHomeroomRequest extends FormRequest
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
            'employee_id' => 'nullable|exists:employees,id',
        ];
    }
}
