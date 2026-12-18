<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreScheduleRequest extends FormRequest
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
            'academic_year_id' => 'required|exists:academic_years,id',
            'school_class_id' => 'required|exists:school_classes,id',
            'subject_id' => 'required|exists:subjects,id',
            'employee_id' => 'nullable|exists:employees,id',
            'day_of_week' => 'required|in:Senin,Selasa,Rabu,Kamis,Jumat,Sabtu',
            'start_time' => 'required_without:time_slots|string|max:10',
            'end_time' => 'required_without:time_slots|string|max:10',
            'time_slots' => 'nullable|array|min:1',
            'time_slots.*.start_time' => 'required_with:time_slots|string|max:10',
            'time_slots.*.end_time' => 'required_with:time_slots|string|max:10',
            'room_id' => 'nullable|exists:rooms,id',
            'room' => 'nullable|string|max:100',
            'topic' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            'is_active' => 'boolean',
        ];
    }
}
