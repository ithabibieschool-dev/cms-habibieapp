<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCmsSlidersRequest extends FormRequest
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
            'sliders' => ['required', 'array', 'min:1'],
            'sliders.*.id' => ['nullable', 'string'],
            'sliders.*.tag' => ['required', 'string', 'max:100'],
            'sliders.*.title' => ['required', 'string', 'max:200'],
            'sliders.*.description' => ['required', 'string', 'max:1000'],
            'sliders.*.image' => ['nullable', 'string'],
            'sliders.*.image_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'sliders.*.is_active' => ['nullable', 'boolean'],
            'footer_cards' => ['nullable', 'array'],
            'footer_cards.*.title' => ['required', 'string', 'max:100'],
            'footer_cards.*.subtitle' => ['required', 'string', 'max:200'],
            'footer_cards.*.color' => ['nullable', 'string'],
            'footer_info' => ['nullable', 'array'],
            'footer_info.badge_text' => ['nullable', 'string', 'max:100'],
            'footer_info.help_title' => ['nullable', 'string', 'max:150'],
            'footer_info.help_subtitle' => ['nullable', 'string', 'max:250'],
            'footer_info.copyright_text' => ['nullable', 'string', 'max:250'],
        ];
    }
}
