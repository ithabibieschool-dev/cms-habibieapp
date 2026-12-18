<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePortfolioRequest extends FormRequest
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
            'student_id' => 'required|exists:students,id',
            'academic_year_id' => 'nullable|exists:academic_years,id',
            'subject_id' => 'nullable|exists:subjects,id',
            'iep_goal_id' => 'nullable|exists:iep_goals,id',
            'title' => 'required|string|max:255',
            'category' => 'required|in:proyek_sains,karya_seni,literasi_menulis,kegiatan_sosial,teknologi_coding,keterampilan_hidup,olahraga_kesehatan',
            'activity_date' => 'required|date',
            'description' => 'nullable|string',
            'reflection' => 'nullable|string',
            'media_type' => 'required|in:gambar,video,dokumen,tautan_eksternal',
            'file' => 'nullable|file|mimes:jpg,jpeg,png,gif,pdf,doc,docx,mp4,zip|max:20480', // Maks 20MB
            'media_url' => 'nullable|url|max:255',
            'status' => 'required|in:draft,diserahkan,tervalidasi,perlu_revisi',
            'is_featured' => 'nullable|boolean',
        ];
    }
}
