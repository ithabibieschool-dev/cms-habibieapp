<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadTrialStudentContractRequest extends FormRequest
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
            'student_contract_file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'school_class_id' => ['nullable', 'exists:school_classes,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'student_contract_file.required' => 'Berkas Kontrak Siswa yang sudah ditandatangani wajib diunggah.',
            'student_contract_file.file' => 'Berkas Kontrak Siswa tidak valid.',
            'student_contract_file.mimes' => 'Format Kontrak Siswa harus berupa PDF atau Gambar (JPG, PNG).',
            'student_contract_file.max' => 'Ukuran berkas Kontrak Siswa maksimal 5 MB.',
        ];
    }
}
