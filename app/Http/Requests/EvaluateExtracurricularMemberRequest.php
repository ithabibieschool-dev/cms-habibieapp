<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class EvaluateExtracurricularMemberRequest extends FormRequest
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
            'predicate' => ['nullable', 'in:A,B,C,D'],
            'achievement_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
