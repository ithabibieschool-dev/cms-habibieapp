<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateExamAttendanceRequest extends FormRequest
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
            'participants' => ['required', 'array', 'min:1'],
            'participants.*.id' => ['required', 'integer', 'exists:exam_participants,id'],
            'participants.*.attendance_status' => ['required', 'in:belum,hadir,izin,sakit,alpa'],
            'participants.*.seat_number' => ['nullable', 'string', 'max:30'],
            'participants.*.notes' => ['nullable', 'string', 'max:255'],
        ];
    }
}
