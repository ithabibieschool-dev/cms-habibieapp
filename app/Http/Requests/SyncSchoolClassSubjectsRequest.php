<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SyncSchoolClassSubjectsRequest extends FormRequest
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
            'items' => ['present', 'array'],
            'items.*.subject_id' => ['required', 'integer', 'exists:subjects,id'],
            'items.*.grade_level_id' => ['nullable', 'integer', 'exists:grade_levels,id'],
            'items.*.hours_per_week' => ['nullable', 'integer', 'min:1', 'max:20'],
            'items.*.is_active' => ['nullable', 'boolean'],
        ];
    }
}
