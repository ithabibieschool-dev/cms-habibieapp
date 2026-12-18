<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAspirationRequest extends FormRequest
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
            'submitter_role' => ['nullable', 'string', 'max:50'],
            'submitter_name' => ['nullable', 'string', 'max:100'],
            'submitter_contact' => ['nullable', 'string', 'max:100'],
            'is_anonymous' => ['boolean'],
            'category' => ['required', 'in:fasilitas,kurikulum,keuangan,layanan_staf,kebersihan_keamanan,lainnya'],
            'subject' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string', 'max:3000'],
            'attachment' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ];
    }
}
