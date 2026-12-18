<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCourseTopicRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'prerequisite_topic_id' => 'nullable|exists:course_topics,id',
            'title' => 'required|string|max:255',
            'summary' => 'nullable|string',
            'content' => 'nullable|string',
            'video_url' => 'nullable|url|max:500',
            'estimated_minutes' => 'nullable|integer|min:5|max:600',
            'order' => 'nullable|integer|min:1',
        ];
    }
}
