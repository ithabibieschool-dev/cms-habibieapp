<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentBranchTransferRequest extends FormRequest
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
            'student_id' => 'required|exists:students,id',
            'to_branch_id' => 'required|exists:school_branches,id',
            'to_class_id' => 'nullable|exists:school_classes,id',
            'academic_year_id' => 'nullable|exists:academic_years,id',
            'effective_date' => 'required|date',
            'reason' => 'required|string|max:1000',
            'supporting_document' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'notes' => 'nullable|string|max:500',
        ];
    }
}
