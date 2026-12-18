<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTopicLevelRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $level = $this->route('level');
        $levelId = is_object($level) ? $level->id : $level;
        $topicId = $this->input('subject_topic_id', is_object($level) ? $level->subject_topic_id : null);

        return [
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('topic_levels', 'code')
                    ->where(fn($q) => $q->where('subject_topic_id', $topicId))
                    ->ignore($levelId),
            ],
            'rank_order' => ['nullable', 'integer', 'min:1'],
            'teaching_scope' => ['sometimes', 'required', 'string'],
            'mastery_indicators' => ['nullable', 'string'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}

