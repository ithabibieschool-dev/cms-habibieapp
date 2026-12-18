<?php

namespace App\Http\Requests;

use App\Models\StudentLeave;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStudentLeaveRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'student_id' => ['required', 'exists:students,id'],
            'permission_type' => ['required', Rule::in(array_keys(StudentLeave::PERMISSION_TYPES))],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
            'attachment' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'applicant_name' => ['required', 'string', 'max:150'],
            'applicant_phone' => ['nullable', 'string', 'max:50'],
        ];
    }

    /**
     * Get custom attributes for validator errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'student_id' => 'Siswa',
            'permission_type' => 'Jenis Izin / Sakit',
            'start_date' => 'Tanggal Mulai',
            'end_date' => 'Tanggal Selesai',
            'reason' => 'Alasan Izin / Sakit',
            'attachment' => 'Foto Surat Dokter / Bukti',
            'applicant_name' => 'Nama Pemohon (Orang Tua / Wali)',
            'applicant_phone' => 'Nomor Kontak Pemohon',
        ];
    }
}
