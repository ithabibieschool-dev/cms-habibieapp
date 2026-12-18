<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveAdmissionFeeComponentRequest extends FormRequest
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
        $component = $this->route('admissionFeeComponent');
        $uniqueCodeRule = Rule::unique('admission_fee_components', 'code');
        if ($component) {
            $uniqueCodeRule->ignore($component->id);
        }

        return [
            'code' => ['required', 'string', 'max:50', $uniqueCodeRule],
            'name' => ['required', 'string', 'max:255'],
            'fee_type' => ['required', 'string', Rule::in(['entrance_fee', 'spp_bulanan', 'general'])],
            'default_amount' => ['required', 'numeric', 'min:0'],
            'billing_cycle' => ['required', 'string', Rule::in(['sekali_bayar', 'bulanan', 'semester', 'tahunan'])],
            'billing_day' => ['nullable', 'integer', 'min:1', 'max:28'],
            'due_day' => ['nullable', 'integer', 'min:1', 'max:28'],
            'auto_generate' => ['boolean'],
            'installment_eligible' => ['boolean'],
            'income_category_id' => ['nullable', 'exists:income_categories,id'],
            'cash_account_id' => ['nullable', 'exists:cash_accounts,id'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
