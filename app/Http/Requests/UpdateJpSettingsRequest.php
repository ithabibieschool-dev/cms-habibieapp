<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateJpSettingsRequest extends FormRequest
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
            'jp_duration_minutes' => 'required|integer|min:15|max:180',
            'schedule_start_time' => 'required|date_format:H:i',
            'schedule_slot_count' => 'required|integer|min:1',
            'target_jp_per_week' => 'required|integer|min:1|max:60',
        ];
    }
}
