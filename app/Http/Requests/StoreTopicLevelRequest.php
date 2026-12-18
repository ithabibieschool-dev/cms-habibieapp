<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTopicLevelRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (! $this->filled('subject_topic_id') && $this->route('topic')) {
            $topic = $this->route('topic');
            $this->merge([
                'subject_topic_id' => is_object($topic) ? $topic->id : $topic,
            ]);
        }
    }

    public function rules(): array
    {
        $topicId = $this->route('topic')
            ? (is_object($this->route('topic')) ? $this->route('topic')->id : $this->route('topic'))
            : $this->input('subject_topic_id');

        return [
            'subject_topic_id' => ['required', 'exists:subject_topics,id'],
            'name' => ['required', 'string', 'max:150'],
            'code' => [
                'required',
                'string',
                'max:30',
                Rule::unique('topic_levels', 'code')->where(function ($query) use ($topicId) {
                    return $query->where('subject_topic_id', $topicId);
                }),
            ],
            'rank_order' => ['nullable', 'integer', 'min:1'],
            'teaching_scope' => ['required', 'string'],
            'mastery_indicators' => ['nullable', 'string'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
