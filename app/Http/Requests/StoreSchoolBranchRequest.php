<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSchoolBranchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'code' => strtoupper(trim((string) $this->input('code'))),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'code' => ['required', 'string', 'max:50', 'unique:school_branches,code'],
            'type' => ['required', 'in:pusat,cabang_sekolah,tempat_les,kampus_satelit'],
            'curriculum_mode' => ['required', 'in:shared_from_center,independent'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:100'],
            'head_name' => ['nullable', 'string', 'max:150'],
            'is_active' => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama cabang/unit wajib diisi.',
            'code.required' => 'Kode cabang wajib diisi.',
            'code.unique' => 'Kode cabang sudah digunakan oleh cabang lain.',
            'type.required' => 'Jenis cabang/unit wajib dipilih.',
            'curriculum_mode.required' => 'Mode materi/kurikulum wajib dipilih.',
        ];
    }
}
