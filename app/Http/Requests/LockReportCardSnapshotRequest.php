<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LockReportCardSnapshotRequest extends FormRequest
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
            'semester_id' => ['required', 'integer', 'exists:semesters,id'],
        ];
    }
}
