<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ScanStudentQrAttendanceRequest extends FormRequest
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
            'qr_code' => ['required', 'string', 'max:500'],
            'date' => ['required', 'date_format:Y-m-d'],
            'attendance_type' => ['required', 'in:harian,mapel'],
            'school_class_id' => ['nullable', 'exists:school_classes,id'],
            'subject_id' => ['nullable', 'exists:subjects,id'],
            'check_in' => ['nullable', 'date_format:H:i'],
        ];
    }
}
