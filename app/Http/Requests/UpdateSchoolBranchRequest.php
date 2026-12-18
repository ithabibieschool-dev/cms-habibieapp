<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSchoolBranchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $branch = $this->route('branch');
        if ($branch && !$branch->isPusat()) {
            $this->merge([
                'code' => strtoupper(trim((string) $this->input('code'))),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $branch = $this->route('branch');
        $codeRule = ($branch && $branch->isPusat())
            ? ['nullable', 'string']
            : ['required', 'string', 'max:50', Rule::unique('school_branches', 'code')->ignore($branch?->id)];

        return [
            'name' => ['required', 'string', 'max:150'],
            'code' => $codeRule,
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
            'code.unique' => 'Kode cabang sudah digunakan.',
        ];
    }
}
