<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTrialAspectSettingRequest extends FormRequest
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
            'title' => ['nullable', 'string', 'max:255'],
            'code' => ['nullable', 'string', 'max:50'],
            'type' => ['required', 'in:option,dropdown,matrix_scale,option_and_matrix,heading,text'],
            'options' => ['nullable', 'array'],
            'options.*' => ['string'],
            'has_environment_matrix' => ['boolean'],
            'default_score' => ['nullable', 'integer', 'min:1', 'max:5'],
            'order_index' => ['nullable', 'integer'],
            'school_branch_id' => ['nullable', 'exists:school_branches,id'],
        ];
    }
}
