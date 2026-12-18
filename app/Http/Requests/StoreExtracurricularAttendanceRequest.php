<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreExtracurricularAttendanceRequest extends FormRequest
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
            'semester_id' => ['required', 'exists:semesters,id'],
            'date' => ['required', 'date'],
            'topic' => ['nullable', 'string', 'max:255'],
            'attendances' => ['required', 'array', 'min:1'],
            'attendances.*.student_id' => ['required', 'exists:students,id'],
            'attendances.*.status' => ['required', 'in:hadir,izin,sakit,alpa'],
            'attendances.*.notes' => ['nullable', 'string', 'max:255'],
        ];
    }
}
