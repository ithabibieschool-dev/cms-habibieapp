<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAssignmentRequest extends FormRequest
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
            'subject_id' => 'required|exists:subjects,id',
            'school_class_id' => 'nullable|exists:school_classes,id',
            'grade_level_id' => 'nullable|exists:grade_levels,id',
            'title' => 'required|string|max:255',
            'instructions' => 'nullable|string',
            'submission_type' => 'required|in:file_upload,text_entry,both',
            'due_date' => 'required|date',
            'max_score' => 'nullable|integer|min:1|max:100',
            'attachment' => 'nullable|file|mimes:pdf,doc,docx,ppt,pptx,xls,xlsx,zip,rar,jpg,jpeg,png|max:25600',
            'status' => 'required|in:draft,published,closed',
        ];
    }
}
