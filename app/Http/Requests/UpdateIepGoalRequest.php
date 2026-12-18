<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateIepGoalRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'subject_id' => 'nullable|exists:subjects,id',
            'category' => 'required|in:akademik,keterampilan_hidup,karakter_sosial,minat_bakat',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'target_date' => 'nullable|date',
            'status' => 'required|in:belum_mulai,dalam_proses,tercapai,perlu_penyesuaian',
            'evidence_notes' => 'nullable|string',
            'order' => 'nullable|integer',
        ];
    }
}
