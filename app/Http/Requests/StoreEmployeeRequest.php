<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEmployeeRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $employeeId = $this->route('employee');

        return [
            'nip' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('employees', 'nip')->ignore($employeeId),
            ],
            'nuptk' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('employees', 'nuptk')->ignore($employeeId),
            ],
            'nik' => ['nullable', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'type' => ['required', 'in:guru,staf,kepala_sekolah,konselor_bk'],
            'employment_status' => ['required', 'in:tetap,kontrak,honorer'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => [
                'nullable',
                'email',
                'max:100',
                Rule::unique('employees', 'email')->ignore($employeeId),
            ],
            'address' => ['nullable', 'string', 'max:500'],
            'join_date' => ['nullable', 'date'],
            'is_active' => ['boolean'],
            'create_user_account' => ['boolean'],
            'subject_ids' => ['nullable', 'array'],
            'subject_ids.*' => ['exists:subjects,id'],
        ];
    }

    /**
     * Custom messages.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama lengkap pegawai wajib diisi.',
            'gender.required' => 'Jenis kelamin wajib dipilih.',
            'type.required' => 'Jabatan/tipe pegawai wajib dipilih.',
            'employment_status.required' => 'Status kepegawaian wajib dipilih.',
            'nip.unique' => 'NIP sudah terdaftar pada pegawai lain.',
            'nuptk.unique' => 'NUPTK sudah terdaftar pada pegawai lain.',
            'email.unique' => 'Email sudah terdaftar pada pegawai lain.',
            'email.email' => 'Format email tidak valid.',
        ];
    }
}
