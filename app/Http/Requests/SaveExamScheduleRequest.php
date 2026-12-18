<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveExamScheduleRequest extends FormRequest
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
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'semester_id' => ['nullable', 'exists:semesters,id'],
            'school_branch_id' => ['nullable', 'exists:school_branches,id'],
            'exam_type_id' => ['required', 'exists:exam_types,id'],
            'target_type' => ['required', 'in:class,student'],
            'school_class_id' => ['nullable', 'exists:school_classes,id'],
            'student_id' => ['nullable', 'exists:students,id'],
            'subject_id' => ['required', 'exists:subjects,id'],
            'supervisor_id' => ['nullable', 'exists:employees,id'],
            'room_id' => ['nullable', 'exists:rooms,id'],
            'room' => ['nullable', 'string', 'max:100'],
            'cbt_exam_id' => ['nullable', 'exists:cbt_exams,id'],
            'title' => ['nullable', 'string', 'max:200'],
            'exam_date' => ['required', 'date'],
            'start_time' => ['required', 'string', 'max:10'],
            'end_time' => ['required', 'string', 'max:10'],
            'delivery_mode' => ['required', 'in:tatap_muka,cbt,praktik,online'],
            'requires_financial_clearance' => ['boolean'],
            'status' => ['required', 'in:terjadwal,berlangsung,selesai,dibatalkan'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
