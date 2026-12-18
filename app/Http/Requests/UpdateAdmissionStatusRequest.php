<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAdmissionStatusRequest extends FormRequest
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
            'status' => ['required', 'in:submitted,under_review,assessed,accepted,rejected'],
            'review_notes' => ['nullable', 'string', 'max:1000'],
            'assessment_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'verified_documents' => ['nullable', 'array'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'status' => 'status seleksi admisi',
            'review_notes' => 'catatan hasil verifikasi',
            'assessment_score' => 'skor asesmen/observasi',
        ];
    }
}
