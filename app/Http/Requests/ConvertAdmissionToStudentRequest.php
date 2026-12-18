<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ConvertAdmissionToStudentRequest extends FormRequest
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
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'nis' => ['nullable', 'string', 'max:30', 'unique:students,nis'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'school_class_id' => 'rombel kelas penempatan',
            'nis' => 'nomor induk siswa (NIS)',
        ];
    }
}
