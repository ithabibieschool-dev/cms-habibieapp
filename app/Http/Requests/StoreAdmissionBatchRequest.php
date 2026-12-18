<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAdmissionBatchRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('admissions.manage') ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $batchId = $this->route('batch')?->id ?? null;

        return [
            'academic_year_id' => ['nullable', 'exists:academic_years,id'],
            'name' => ['required', 'string', 'max:255'],
            'batch_code' => ['required', 'string', 'max:50', 'unique:admission_batches,batch_code,' . $batchId],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'quota' => ['nullable', 'integer', 'min:0'],
            'registration_fee' => ['nullable', 'numeric', 'min:0'],
            'is_active' => ['boolean'],
            'description' => ['nullable', 'string', 'max:2000'],
            'required_documents' => ['nullable', 'array'],
        ];
    }

    /**
     * Custom attribute names for validation errors.
     */
    public function attributes(): array
    {
        return [
            'name' => 'nama gelombang pendaftaran',
            'batch_code' => 'kode gelombang unik',
            'start_date' => 'tanggal mulai pendaftaran',
            'end_date' => 'tanggal berakhir pendaftaran',
            'quota' => 'kuota pendaftar',
            'registration_fee' => 'biaya pendaftaran',
            'required_documents' => 'daftar berkas wajib',
        ];
    }
}
