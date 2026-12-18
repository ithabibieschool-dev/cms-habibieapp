<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOfficialLetterRequest extends FormRequest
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
            'letter_template_id' => ['required', 'exists:letter_templates,id'],
            'student_id' => ['nullable', 'exists:students,id'],
            'employee_id' => ['nullable', 'exists:employees,id'],
            'letter_date' => ['required', 'date'],
            'valid_until' => ['nullable', 'date', 'after_or_equal:letter_date'],
            'purpose' => ['required', 'string', 'max:500'],
            'reference_number' => ['nullable', 'string', 'max:100'],
            'custom_variables' => ['nullable', 'array'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * Custom attribute names for validation errors.
     */
    public function attributes(): array
    {
        return [
            'letter_template_id' => 'templat surat dinas',
            'student_id' => 'siswa penerima surat',
            'employee_id' => 'pegawai penerima surat',
            'letter_date' => 'tanggal surat',
            'valid_until' => 'masa berlaku surat',
            'purpose' => 'keperluan/peruntukan surat',
            'reference_number' => 'nomor surat referensi',
        ];
    }
}
