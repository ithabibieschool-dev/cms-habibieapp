<?php

namespace App\Http\Requests;

use App\Services\SchoolPresetService;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingPresetRequest extends FormRequest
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
            'school_preset' => ['required', 'string', 'in:' . implode(',', array_keys(SchoolPresetService::PRESETS))],
        ];
    }
}
