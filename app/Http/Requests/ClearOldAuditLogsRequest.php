<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ClearOldAuditLogsRequest extends FormRequest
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
            'days' => ['nullable', 'integer', 'min:1', 'max:3650'],
        ];
    }
}
