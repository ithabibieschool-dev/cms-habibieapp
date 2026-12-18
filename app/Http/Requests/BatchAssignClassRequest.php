<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BatchAssignClassRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('re_registration.assign');
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            're_registration_ids' => ['required', 'array', 'min:1'],
            're_registration_ids.*' => ['required', 'integer', 'exists:student_re_registrations,id'],
            'to_class_id' => ['required_unless:academic_status,lulus,mutasi_keluar', 'nullable', 'integer', 'exists:school_classes,id'],
            'academic_status' => ['required', Rule::in(['naik_kelas', 'tinggal_kelas', 'lulus', 'mutasi_keluar'])],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            're_registration_ids.required' => 'Pilih setidaknya satu siswa untuk ditempatkan ke kelas.',
            're_registration_ids.min' => 'Pilih setidaknya satu siswa untuk ditempatkan ke kelas.',
            'to_class_id.required_unless' => 'Kelas tujuan tahun ajaran baru wajib dipilih.',
            'academic_status.required' => 'Status akademik wajib dipilih.',
        ];
    }
}

