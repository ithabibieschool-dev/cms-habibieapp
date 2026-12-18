<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class QueryPublicAdmissionStatusRequest extends FormRequest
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
            'registration_number' => ['required', 'string'],
            'birth_date' => ['required', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'registration_number' => 'nomor registrasi PPDB',
            'birth_date' => 'tanggal lahir calon siswa',
        ];
    }
}
