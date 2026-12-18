<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreIncomingLetterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('letters.manage') ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'reference_number' => ['required', 'string', 'max:150'],
            'sender' => ['required', 'string', 'max:255'],
            'recipient' => ['required', 'string', 'max:255'],
            'subject' => ['required', 'string', 'max:500'],
            'letter_date' => ['required', 'date'],
            'received_date' => ['required', 'date'],
            'urgency' => ['required', 'in:biasa,penting,segera,rahasia'],
            'disposition_to' => ['nullable', 'string', 'max:255'],
            'disposition_notes' => ['nullable', 'string', 'max:1000'],
            'file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'], // Max 5MB
            'status' => ['required', 'in:diterima,didisposisikan,diproses,selesai'],
        ];
    }

    /**
     * Custom attribute names for validation errors.
     */
    public function attributes(): array
    {
        return [
            'reference_number' => 'nomor surat asal',
            'sender' => 'instansi/pihak pengirim',
            'recipient' => 'pihak penerima tujuan',
            'subject' => 'perihal surat',
            'letter_date' => 'tanggal surat asal',
            'received_date' => 'tanggal diterima',
            'urgency' => 'derajat urgensi',
            'disposition_to' => 'tujuan disposisi',
            'disposition_notes' => 'catatan disposisi',
            'file' => 'berkas pindaian fisik',
        ];
    }
}
