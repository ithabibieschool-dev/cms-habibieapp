<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BulkStudentAttendanceRequest extends FormRequest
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
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'date' => ['required', 'date_format:Y-m-d'],
            'attendance_type' => ['required', 'in:harian,mapel'],
            'subject_id' => ['nullable', 'exists:subjects,id'],
            'session_name' => ['nullable', 'string', 'max:50'],
            'attendances' => ['required', 'array'],
            'attendances.*.student_id' => ['required', 'exists:students,id'],
            'attendances.*.status' => ['required', 'in:hadir,terlambat,izin,sakit,alpa'],
            'attendances.*.check_in' => ['nullable', 'date_format:H:i'],
            'attendances.*.notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * Custom attributes for validator errors.
     */
    public function attributes(): array
    {
        return [
            'school_class_id' => 'kelas rombel',
            'date' => 'tanggal presensi',
            'attendance_type' => 'tipe presensi',
            'subject_id' => 'mata pelajaran',
            'attendances' => 'daftar kehadiran siswa',
            'attendances.*.status' => 'status kehadiran',
        ];
    }
}
