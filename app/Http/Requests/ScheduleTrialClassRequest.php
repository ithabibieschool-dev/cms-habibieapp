<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ScheduleTrialClassRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->input('room_id') === '') {
            $this->merge(['room_id' => null]);
        }
        if ($this->input('assigned_teacher_2_id') === '') {
            $this->merge(['assigned_teacher_2_id' => null]);
        }
        if (!$this->filled('session_type')) {
            $this->merge(['session_type' => 'tatap_muka']);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'assigned_teacher_id' => ['required', 'exists:employees,id'],
            'assigned_teacher_2_id' => ['nullable', 'different:assigned_teacher_id', 'exists:employees,id'],
            'scheduled_date' => ['required', 'date'],
            'scheduled_time_start' => ['required', 'string'],
            'scheduled_time_end' => ['required', 'string'],
            'session_type' => ['nullable', 'in:tatap_muka,online'],
            'room_id' => ['nullable', 'exists:rooms,id'],
            'location_notes' => ['nullable', 'string', 'max:255'],
        ];
    }
}
