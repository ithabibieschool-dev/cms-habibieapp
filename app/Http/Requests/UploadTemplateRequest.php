<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadTemplateRequest extends FormRequest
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
            'template_zip' => ['required', 'file', 'mimes:zip', 'max:10240'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'template_zip.required' => 'Silakan pilih berkas paket template (.zip) terlebih dahulu.',
            'template_zip.mimes' => 'Format berkas harus berupa arsip .zip.',
            'template_zip.max' => 'Ukuran paket template maksimal 10 MB.',
        ];
    }
}
