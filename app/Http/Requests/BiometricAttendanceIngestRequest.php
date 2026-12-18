<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BiometricAttendanceIngestRequest extends FormRequest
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
            'device_id' => ['required', 'string', 'max:80'],
            'scan_type' => ['required', 'in:rfid,fingerprint,face,qr'],
            'identifier' => ['required', 'string', 'max:100'],
            'scanned_at' => ['nullable', 'date'],
        ];
    }
}
