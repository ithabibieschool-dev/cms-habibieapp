<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentRequest extends FormRequest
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
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'nisn' => ['nullable', 'string', 'max:20', 'unique:students,nisn'],
            'nis' => ['nullable', 'string', 'max:20', 'unique:students,nis'],
            'nik' => ['nullable', 'string', 'max:20'],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date_format:Y-m-d'],
            'religion' => ['nullable', 'string', 'max:30'],
            'blood_type' => ['nullable', 'string', 'max:5'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:100', 'unique:users,email'],
            'learning_type' => ['required', 'in:reguler,homeschooling'],
            'school_branch_id' => ['nullable', 'exists:school_branches,id'],
            'status' => ['required', 'in:calon_siswa,aktif,belum_ada_kelas,lulus,mutasi,dropout'],
            'current_class_id' => ['nullable', 'exists:school_classes,id'],
            'grade_level_id' => ['nullable', 'exists:grade_levels,id'],
            'admission_date' => ['nullable', 'date_format:Y-m-d'],
            'medical_history' => ['nullable', 'string', 'max:1000'],
            'father_name' => ['nullable', 'string', 'max:255'],
            'father_phone' => ['nullable', 'string', 'max:30'],
            'mother_name' => ['nullable', 'string', 'max:255'],
            'mother_phone' => ['nullable', 'string', 'max:30'],
            'guardian_name' => ['nullable', 'string', 'max:255'],
            'guardian_phone' => ['nullable', 'string', 'max:30'],
            'emergency_contact_name' => ['nullable', 'string', 'max:255'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:30'],
        ];
    }

    /**
     * Custom attributes for validator errors.
     */
    public function attributes(): array
    {
        return [
            'name' => 'nama lengkap siswa',
            'gender' => 'jenis kelamin',
            'nisn' => 'NISN',
            'nis' => 'NIS lokal',
            'learning_type' => 'jalur belajar',
            'current_class_id' => 'kelas rombel',
            'status' => 'status kesiswaan',
        ];
    }
}
