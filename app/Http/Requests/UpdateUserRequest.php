<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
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
        $user = $this->route('user');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user?->id)],
            'password' => ['nullable', 'string', Password::defaults()],
            'role' => ['nullable', 'string', 'exists:roles,name'],
            'employee_id' => ['nullable', 'integer', 'exists:employees,id'],
            'student_id' => ['nullable', 'integer', 'exists:students,id'],
            'child_student_ids' => ['nullable', 'array'],
            'child_student_ids.*' => ['integer', 'exists:students,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.unique' => 'Alamat email ini telah terdaftar pada akun lain.',
            'role.exists' => 'Peran pengguna yang dipilih tidak valid.',
        ];
    }
}
