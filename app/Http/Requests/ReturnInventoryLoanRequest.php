<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReturnInventoryLoanRequest extends FormRequest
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
            'return_condition' => ['required', 'in:baik,rusak_ringan,rusak_berat'],
            'return_notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
