<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpsertScheduleWeeklyTopicRequest extends FormRequest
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
            'subject_topic_id' => 'nullable|exists:subject_topics,id',
            'topic' => 'required|string|max:255',
            'notes' => 'nullable|string|max:1000',
        ];
    }
}
