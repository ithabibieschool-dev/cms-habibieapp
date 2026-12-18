<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentMedicalRecordRequest extends FormRequest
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
            'student_id' => ['required', 'exists:students,id'],
            'record_date' => ['required', 'date'],
            'record_type' => ['required', 'in:checkup,allergy,clinic_visit,immunization'],
            'title' => ['required', 'string', 'max:255'],
            'symptoms_or_notes' => ['nullable', 'string'],
            'treatment' => ['nullable', 'string'],
        ];
    }
}
