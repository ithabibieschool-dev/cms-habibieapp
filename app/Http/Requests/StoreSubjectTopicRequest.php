<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSubjectTopicRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'subject_id' => ['required', 'exists:subjects,id'],
            'grade_level_id' => ['nullable', 'exists:grade_levels,id'],
            'code' => [
                'required',
                'string',
                'max:30',
                Rule::unique('subject_topics', 'code')->where(function ($query) {
                    $query->where('subject_id', $this->input('subject_id'));
                    if ($this->filled('grade_level_id')) {
                        $query->where('grade_level_id', $this->input('grade_level_id'));
                    } else {
                        $query->whereNull('grade_level_id');
                    }
                    return $query;
                }),
            ],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:500'],
            'order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}

