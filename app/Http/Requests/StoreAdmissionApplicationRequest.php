<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAdmissionApplicationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     * Pendaftaran publik terbuka tanpa perlu login.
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
            'admission_batch_id' => ['required', 'exists:admission_batches,id'],
            'target_grade_level_id' => ['nullable', 'exists:grade_levels,id'],
            'learning_type' => ['required', 'in:reguler,homeschooling'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'birth_place' => ['nullable', 'string', 'max:150'],
            'birth_date' => ['required', 'date'],
            'nisn' => ['nullable', 'string', 'max:30'],
            'nik' => ['nullable', 'string', 'max:30'],
            'religion' => ['nullable', 'string', 'max:50'],
            'blood_type' => ['nullable', 'string', 'max:5'],
            'address' => ['nullable', 'string', 'max:1000'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:100'],
            'previous_school' => ['nullable', 'string', 'max:255'],
            'father_name' => ['nullable', 'string', 'max:255'],
            'father_phone' => ['nullable', 'string', 'max:50'],
            'father_occupation' => ['nullable', 'string', 'max:100'],
            'mother_name' => ['nullable', 'string', 'max:255'],
            'mother_phone' => ['nullable', 'string', 'max:50'],
            'mother_occupation' => ['nullable', 'string', 'max:100'],
            'guardian_name' => ['nullable', 'string', 'max:255'],
            'guardian_phone' => ['nullable', 'string', 'max:50'],
            'custom_fields' => ['nullable', 'array', 'max:20'],
            'files' => ['nullable', 'array', 'max:10'],
            'files.*' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'], // Max 5MB
        ];
    }

    /**
     * Custom attribute names for validation errors.
     */
    public function attributes(): array
    {
        return [
            'admission_batch_id' => 'gelombang pendaftaran',
            'target_grade_level_id' => 'jenjang kelas yang dituju',
            'learning_type' => 'jalur belajar',
            'name' => 'nama lengkap calon siswa',
            'gender' => 'jenis kelamin',
            'birth_place' => 'tempat lahir',
            'birth_date' => 'tanggal lahir',
            'phone' => 'nomor kontak calon siswa/ortu',
            'email' => 'alamat email',
            'father_name' => 'nama ayah',
            'father_phone' => 'nomor telepon/WhatsApp ayah',
            'mother_name' => 'nama ibu',
            'mother_phone' => 'nomor telepon/WhatsApp ibu',
        ];
    }
}
