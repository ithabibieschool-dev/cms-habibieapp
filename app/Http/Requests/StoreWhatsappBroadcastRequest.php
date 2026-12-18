<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreWhatsappBroadcastRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'target_audience' => ['required', 'in:all_parents,class_parents,all_teachers'],
            'target_class_id' => ['nullable', 'exists:school_classes,id'],
            'message_template' => ['required', 'string', 'max:2000'],
            'scheduled_at' => ['nullable', 'date'],
        ];
    }
}
