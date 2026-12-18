<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ParseTeachingJournalNarrativeRequest extends FormRequest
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
            'school_class_id' => ['required', 'integer', 'exists:school_classes,id'],
            'narrative' => ['required', 'string', 'max:5000'],
        ];
    }
}
