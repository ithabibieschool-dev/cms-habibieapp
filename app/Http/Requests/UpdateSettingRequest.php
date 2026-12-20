<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // School Identity & Branding
            'school_name' => ['sometimes', 'required', 'string', 'max:255'],
            'school_npsn' => ['nullable', 'string', 'max:30'],
            'school_address' => ['nullable', 'string', 'max:500'],
            'school_phone' => ['nullable', 'string', 'max:50'],
            'school_email' => ['nullable', 'email', 'max:100'],
            'school_logo' => ['nullable'],
            'remove_logo' => ['nullable', 'boolean'],
            'school_favicon' => ['nullable', 'file', 'mimes:ico,png,svg,webp,jpg,jpeg', 'max:1024'],
            'remove_favicon' => ['nullable', 'boolean'],
            'app_title' => ['nullable', 'string', 'max:100'],
            'app_header_title' => ['nullable', 'string', 'max:100'],
            'app_header_subtitle' => ['nullable', 'string', 'max:120'],
            'ui_theme' => ['nullable', 'string', 'in:modern,fm27'],

            // Attendance & Academic Parameters
            'attendance_late_tolerance' => ['sometimes', 'required', 'integer', 'min:0', 'max:180'],
            'school_start_time' => ['sometimes', 'required', 'string', 'date_format:H:i'],

            // Feature Toggles
            'feature_lms' => ['boolean'],
            'feature_homeschooling' => ['boolean'],
            'feature_cbt' => ['boolean'],
            'feature_extracurricular' => ['boolean'],
            'feature_library' => ['boolean'],
            'registration_enabled' => ['boolean'],
        ];
    }

    /**
     * Custom messages for validation errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'school_name.required' => 'Nama sekolah wajib diisi.',
            'school_name.max' => 'Nama sekolah maksimal 255 karakter.',
            'school_email.email' => 'Format email sekolah tidak valid.',
            'school_favicon.mimes' => 'Format favicon harus berupa ICO, PNG, SVG, WEBP, atau JPG.',
            'school_favicon.max' => 'Ukuran file favicon maksimal 1 MB.',
            'app_title.max' => 'App Title maksimal 100 karakter.',
            'app_header_title.max' => 'Judul Header maksimal 100 karakter.',
            'app_header_subtitle.max' => 'Subjudul Header maksimal 120 karakter.',
            'attendance_late_tolerance.required' => 'Toleransi keterlambatan wajib diisi.',
            'attendance_late_tolerance.integer' => 'Toleransi keterlambatan harus berupa angka menit.',
            'attendance_late_tolerance.min' => 'Toleransi keterlambatan minimal 0 menit.',
            'school_start_time.required' => 'Jam masuk sekolah wajib ditentukan.',
            'school_start_time.date_format' => 'Format jam masuk harus Jam:Menit (contoh: 07:00).',
        ];
    }
}
