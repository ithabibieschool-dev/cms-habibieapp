<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTeachingJournalRequest extends FormRequest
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
            'school_class_id' => ['required', 'integer', 'exists:school_classes,id'],
            'subject_id' => ['required', 'integer', 'exists:subjects,id'],
            'teaching_schedule_id' => ['nullable', 'integer', 'exists:teaching_schedules,id'],
            'journal_date' => ['required', 'date'],
            'start_time' => ['nullable', 'string', 'max:10'],
            'end_time' => ['nullable', 'string', 'max:10'],
            'duration_hours' => ['required', 'numeric', 'min:0.5', 'max:12'],
            'topic' => ['required', 'string', 'max:255'],
            'module_achievement' => ['nullable', 'string', 'max:1000'],
            'class_obstacles' => ['nullable', 'string', 'max:1000'],
            'class_narrative_raw' => ['nullable', 'string', 'max:5000'],
            'documentation_photo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'evaluations' => ['nullable', 'array'],
            'evaluations.*.student_id' => ['required', 'integer', 'exists:students,id'],
            'evaluations.*.achievement_tag' => ['nullable', 'in:paham_mandiri,perlu_bimbingan,sangat_aktif'],
            'evaluations.*.raw_voice_transcript' => ['nullable', 'string', 'max:2000'],
            'evaluations.*.formal_narrative' => ['nullable', 'string', 'max:2000'],
            'evaluations.*.comprehension_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'evaluations.*.criteria_scores' => ['nullable', 'array'],
            'evaluations.*.criteria_scores.*.evaluation_criterion_id' => ['required_with:evaluations.*.criteria_scores', 'integer', 'exists:evaluation_criteria,id'],
            'evaluations.*.criteria_scores.*.score' => ['required_with:evaluations.*.criteria_scores', 'numeric', 'min:0', 'max:100'],
            'evaluations.*.criteria_scores.*.narrative' => ['nullable', 'string', 'max:1500'],
            'evaluations.*.criteria_scores.*.notes' => ['nullable', 'string', 'max:500'],
        ];
    }
}
