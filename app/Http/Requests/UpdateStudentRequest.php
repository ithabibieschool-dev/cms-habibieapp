<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStudentRequest extends FormRequest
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
        $student = $this->route('student');
        $studentId = $student instanceof \App\Models\Student ? $student->id : $student;
        $userId = $student instanceof \App\Models\Student ? $student->user_id : null;

        return [
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'nisn' => ['nullable', 'string', 'max:20', Rule::unique('students', 'nisn')->ignore($studentId)],
            'nis' => ['nullable', 'string', 'max:20', Rule::unique('students', 'nis')->ignore($studentId)],
            'nipd' => ['nullable', 'string', 'max:30'],
            'nik' => ['nullable', 'string', 'max:20'],
            'kk_number' => ['nullable', 'string', 'max:20'],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date_format:Y-m-d'],
            'religion' => ['nullable', 'string', 'max:30'],
            'blood_type' => ['nullable', 'string', 'max:5'],
            'child_order' => ['nullable', 'integer', 'min:1', 'max:30'],
            'siblings_count' => ['nullable', 'integer', 'min:0', 'max:30'],
            'address' => ['nullable', 'string', 'max:500'],
            'province_code' => ['nullable', 'string', 'max:20'],
            'province_name' => ['nullable', 'string', 'max:120'],
            'regency_code' => ['nullable', 'string', 'max:20'],
            'regency_name' => ['nullable', 'string', 'max:120'],
            'district_code' => ['nullable', 'string', 'max:20'],
            'district_name' => ['nullable', 'string', 'max:120'],
            'village_code' => ['nullable', 'string', 'max:20'],
            'village_name' => ['nullable', 'string', 'max:120'],
            'hamlet' => ['nullable', 'string', 'max:120'],
            'postal_code' => ['nullable', 'string', 'max:10'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'distance_to_school_km' => ['nullable', 'numeric', 'min:0', 'max:9999.99'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:100', Rule::unique('users', 'email')->ignore($userId)],
            'learning_type' => ['required', 'in:reguler,homeschooling'],
            'school_branch_id' => ['nullable', 'exists:school_branches,id'],
            'status' => ['required', 'in:calon_siswa,aktif,belum_ada_kelas,lulus,mutasi,dropout'],
            'current_class_id' => ['nullable', 'exists:school_classes,id'],
            'grade_level_id' => ['nullable', 'exists:grade_levels,id'],
            'admission_date' => ['nullable', 'date_format:Y-m-d'],
            'previous_school' => ['nullable', 'string', 'max:150'],
            'medical_history' => ['nullable', 'string', 'max:1000'],
            'weight_kg' => ['nullable', 'numeric', 'min:1', 'max:300'],
            'height_cm' => ['nullable', 'numeric', 'min:30', 'max:250'],
            'father_name' => ['nullable', 'string', 'max:255'],
            'father_phone' => ['nullable', 'string', 'max:30'],
            'father_nik' => ['nullable', 'string', 'max:20'],
            'father_birth_year' => ['nullable', 'digits:4'],
            'father_education' => ['nullable', 'string', 'max:50'],
            'father_occupation' => ['nullable', 'string', 'max:100'],
            'father_income' => ['nullable', 'string', 'max:80'],
            'mother_name' => ['nullable', 'string', 'max:255'],
            'mother_phone' => ['nullable', 'string', 'max:30'],
            'mother_nik' => ['nullable', 'string', 'max:20'],
            'mother_birth_year' => ['nullable', 'digits:4'],
            'mother_education' => ['nullable', 'string', 'max:50'],
            'mother_occupation' => ['nullable', 'string', 'max:100'],
            'mother_income' => ['nullable', 'string', 'max:80'],
            'guardian_name' => ['nullable', 'string', 'max:255'],
            'guardian_phone' => ['nullable', 'string', 'max:30'],
            'guardian_nik' => ['nullable', 'string', 'max:20'],
            'guardian_birth_year' => ['nullable', 'digits:4'],
            'guardian_education' => ['nullable', 'string', 'max:50'],
            'guardian_occupation' => ['nullable', 'string', 'max:100'],
            'guardian_income' => ['nullable', 'string', 'max:80'],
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
