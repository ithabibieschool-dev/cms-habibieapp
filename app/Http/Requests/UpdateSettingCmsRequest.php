<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingCmsRequest extends FormRequest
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
            'cms_headline' => ['nullable', 'string', 'max:255'],
            'cms_subheadline' => ['nullable', 'string', 'max:500'],
            'cms_vision' => ['nullable', 'string', 'max:1000'],
            'cms_mission' => ['nullable', 'string', 'max:2000'],
            'cms_facilities' => ['nullable', 'string', 'max:2000'],
            'cms_featured_programs' => ['nullable'],
            'cms_testimonials' => ['nullable'],
        ];
    }
}
