<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AutoFillScheduleWeeklyTopicRequest extends FormRequest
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
            'teaching_schedule_id' => 'required|exists:teaching_schedules,id',
            'week_start_date' => 'required|date',
            'weeks_count' => 'nullable|integer|min:1|max:24',
            'overwrite' => 'nullable|boolean',
        ];
    }
}
