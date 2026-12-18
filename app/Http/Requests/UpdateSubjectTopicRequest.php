<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSubjectTopicRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $topic = $this->route('topic');
        $topicId = is_object($topic) ? $topic->id : $topic;
        $subjectId = $this->input('subject_id', is_object($topic) ? $topic->subject_id : null);
        $gradeLevelId = $this->input('grade_level_id', is_object($topic) ? $topic->grade_level_id : null);

        return [
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('subject_topics', 'code')
                    ->where(function ($query) use ($subjectId, $gradeLevelId) {
                        $query->where('subject_id', $subjectId);
                        if ($gradeLevelId) {
                            $query->where('grade_level_id', $gradeLevelId);
                        } else {
                            $query->whereNull('grade_level_id');
                        }
                        return $query;
                    })
                    ->ignore($topicId),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:500'],
            'order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}

