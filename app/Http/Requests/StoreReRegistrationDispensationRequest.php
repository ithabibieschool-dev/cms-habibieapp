<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreReRegistrationDispensationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('re_registration.dispensation');
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'dispensation_reason' => ['required', 'string', 'max:1000'],
            'dispensation_target_date' => ['required', 'date'],
            'dispensation_document' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'dispensation_reason.required' => 'Alasan dispensasi wajib diisi.',
            'dispensation_target_date.required' => 'Tanggal komitmen/tenggat pelunasan wajib diisi.',
            'dispensation_document.max' => 'Ukuran berkas surat pernyataan maksimal 5MB.',
            'dispensation_document.mimes' => 'Format berkas harus PDF, JPG, atau PNG.',
        ];
    }
}

