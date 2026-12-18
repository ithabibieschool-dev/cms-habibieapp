<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePurchaseOrderRequest extends FormRequest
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
            'vendor_name' => ['required', 'string', 'max:255'],
            'vendor_contact' => ['nullable', 'string', 'max:100'],
            'order_date' => ['required', 'date'],
            'expected_date' => ['nullable', 'date'],
            'total_amount' => ['required', 'numeric', 'min:0'],
            'items_summary' => ['required', 'string'],
        ];
    }
}
