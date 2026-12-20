<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreLearningLkpdRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $subjectId = $this->input('subject_id');
        $topicId = $this->input('subject_topic_id');

        return [
            'subject_id' => ['required', 'integer', 'exists:subjects,id'],
            'subject_topic_id' => [
                'nullable',
                'integer',
                Rule::exists('subject_topics', 'id')->where(fn ($q) => $subjectId ? $q->where('subject_id', $subjectId) : $q),
            ],
            'subject_topic_module_id' => [
                'nullable',
                'integer',
                Rule::exists('subject_topic_modules', 'id')->where(fn ($q) => $topicId ? $q->where('subject_topic_id', $topicId) : $q),
            ],
            'teaching_schedule_id' => ['nullable', 'integer', 'exists:teaching_schedules,id'],
            'lesson_date' => ['nullable', 'date'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'file' => ['required', 'file', 'mimes:pdf,doc,docx,xls,xlsx,png,jpg,jpeg,webp', 'max:15360'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'subject_id.required' => 'Mata pelajaran wajib dipilih.',
            'subject_topic_id.exists' => 'Materi yang dipilih tidak sesuai dengan mata pelajaran.',
            'subject_topic_module_id.exists' => 'Modul yang dipilih tidak sesuai dengan materi.',
            'title.required' => 'Judul LKPD wajib diisi.',
            'file.required' => 'File LKPD wajib diunggah.',
            'file.mimes' => 'Format file LKPD harus PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, atau WEBP.',
            'file.max' => 'Ukuran file LKPD maksimal 15 MB.',
        ];
    }
}
