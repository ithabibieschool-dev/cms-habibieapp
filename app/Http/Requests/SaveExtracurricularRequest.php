<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveExtracurricularRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:50'],
            'instructor_id' => ['nullable', 'exists:employees,id'],
            'room_id' => ['nullable', 'exists:rooms,id'],
            'day_of_week' => ['nullable', 'string', 'max:20'],
            'start_time' => ['nullable', 'string', 'max:10'],
            'end_time' => ['nullable', 'string', 'max:10'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'quota' => ['required', 'integer', 'min:1', 'max:500'],
            'billing_type' => ['required', 'in:gratis,sekali_bayar,bulanan'],
            'fee_amount' => ['nullable', 'numeric', 'min:0'],
            'billing_day' => ['nullable', 'integer', 'min:1', 'max:28'],
            'due_day' => ['nullable', 'integer', 'min:1', 'max:28'],
            'cash_account_id' => ['nullable', 'exists:cash_accounts,id'],
            'income_category_id' => ['nullable', 'exists:income_categories,id'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['boolean'],
        ];
    }

    /**
     * Normalisasi fee_amount berdasarkan billing_type.
     *
     * @return array<string, mixed>
     */
    public function validatedPayload(): array
    {
        $validated = $this->validated();

        if (($validated['billing_type'] ?? 'gratis') === 'gratis') {
            $validated['fee_amount'] = 0;
        } else {
            $validated['fee_amount'] = (float) ($validated['fee_amount'] ?? 0);
        }

        return $validated;
    }
}
