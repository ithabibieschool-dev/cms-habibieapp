<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ApproveDestinationBranchTransferRequest extends FormRequest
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
            'to_class_id' => 'nullable|exists:school_classes,id',
            'destination_notes' => 'nullable|string|max:500',
        ];
    }
}
