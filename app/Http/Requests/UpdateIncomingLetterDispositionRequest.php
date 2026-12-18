<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateIncomingLetterDispositionRequest extends FormRequest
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
            'disposition_to' => ['required', 'string', 'max:255'],
            'disposition_notes' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', 'in:diterima,didisposisikan,diproses,selesai'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'disposition_to' => 'tujuan disposisi',
            'disposition_notes' => 'catatan tindak lanjut disposisi',
            'status' => 'status surat masuk',
        ];
    }
}
