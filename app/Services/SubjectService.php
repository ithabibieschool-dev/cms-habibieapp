<?php

namespace App\Services;

use App\Models\Curriculum;
use App\Models\SchoolClass;
use App\Models\SchoolClassSubject;
use App\Models\Subject;
use App\Models\SubjectType;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SubjectService
{
    /**
     * Get all curriculums with subjects count.
     */
    public function getAllCurriculums(): Collection
    {
        return Curriculum::withCount('subjects')->orderBy('id')->get();
    }

    /**
     * Get subjects, optionally filtered by curriculum id, branch id, or category id.
     */
    public function getSubjects(?int $curriculumId = null, ?int $branchId = null, ?int $categoryId = null): Collection
    {
        $query = Subject::with(['curriculum', 'gradeLevels', 'category', 'branch', 'topics.levels', 'topics.modules'])->orderBy('order')->orderBy('name');

        if ($curriculumId) {
            $query->where('curriculum_id', $curriculumId);
        }

        if ($branchId) {
            $query->where('school_branch_id', $branchId);
        }

        if ($categoryId) {
            $query->where('subject_category_id', $categoryId);
        }

        return $query->get();
    }

    /**
     * Create a curriculum.
     *
     * @param array<string, mixed> $data
     */
    public function createCurriculum(array $data): Curriculum
    {
        return Curriculum::create([
            'name' => $data['name'],
            'code' => strtoupper($data['code']),
            'description' => $data['description'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ]);
    }

    /**
     * Create a new subject with grade levels association.
     *
     * @param array<string, mixed> $data
     */
    public function createSubject(array $data): Subject
    {
        return DB::transaction(function () use ($data) {
            $hours = (int) ($data['hours_per_week'] ?? 2);
            $typeCode = $this->resolveSubjectTypeCode((string) ($data['type'] ?? 'wajib'));
            $subject = Subject::create([
                'school_branch_id' => $data['school_branch_id'] ?? null,
                'subject_category_id' => $data['subject_category_id'] ?? null,
                'curriculum_id' => $data['curriculum_id'] ?? null,
                'code' => strtoupper($data['code']),
                'name' => $data['name'],
                'type' => $typeCode,
                'hours_per_week' => $hours,
                'order' => $data['order'] ?? 0,
                'is_active' => $data['is_active'] ?? true,
            ]);

            if (!empty($data['grade_level_ids']) && is_array($data['grade_level_ids'])) {
                $syncData = [];
                foreach ($data['grade_level_ids'] as $gradeId) {
                    $syncData[$gradeId] = ['hours_per_week' => $hours];
                }
                $subject->gradeLevels()->sync($syncData);
            }

            return $subject;
        });
    }

    /**
     * Generate multiple subjects, one per selected grade level.
     *
     * @param array<string, mixed> $data
     */
    public function createBulkSubjects(array $data): int
    {
        return DB::transaction(function () use ($data) {
            $hours = (int) ($data['hours_per_week'] ?? 2);
            $typeCode = $this->resolveSubjectTypeCode((string) ($data['type'] ?? 'wajib'));
            $baseOrder = (int) Subject::max('order');
            $count = 0;

            foreach ($data['items'] as $idx => $item) {
                $schoolClass = SchoolClass::with('gradeLevels:id')->findOrFail((int) $item['school_class_id']);

                $subject = Subject::create([
                    'school_branch_id' => $data['school_branch_id'] ?? $schoolClass->school_branch_id,
                    'subject_category_id' => $data['subject_category_id'] ?? null,
                    'curriculum_id' => $data['curriculum_id'] ?? null,
                    'code' => strtoupper(trim((string) $item['code'])),
                    'name' => trim((string) $item['name']),
                    'type' => $typeCode,
                    'hours_per_week' => $hours,
                    'order' => $item['order'] ?? ($baseOrder + $idx + 1),
                    'is_active' => $data['is_active'] ?? true,
                ]);

                SchoolClassSubject::updateOrCreate(
                    [
                        'school_class_id' => $schoolClass->id,
                        'subject_id' => $subject->id,
                    ],
                    [
                        'grade_level_id' => $schoolClass->grade_level_id,
                        'hours_per_week' => $hours,
                        'is_active' => true,
                    ]
                );

                $gradeLevelIds = $schoolClass->gradeLevels->pluck('id')->map(fn ($id) => (int) $id)->all();
                if ($schoolClass->grade_level_id && !in_array((int) $schoolClass->grade_level_id, $gradeLevelIds, true)) {
                    $gradeLevelIds[] = (int) $schoolClass->grade_level_id;
                }
                if (!empty($gradeLevelIds)) {
                    $syncData = [];
                    foreach ($gradeLevelIds as $glId) {
                        $syncData[$glId] = ['hours_per_week' => $hours];
                    }
                    $subject->gradeLevels()->sync($syncData);
                }

                $count++;
            }

            return $count;
        });
    }

    /**
     * Update an existing subject.
     *
     * @param array<string, mixed> $data
     */
    public function updateSubject(int $id, array $data): Subject
    {
        return DB::transaction(function () use ($id, $data) {
            $subject = Subject::findOrFail($id);
            $hours = array_key_exists('hours_per_week', $data) && $data['hours_per_week'] !== null
                ? (int) $data['hours_per_week']
                : ($subject->hours_per_week ?? 2);

            $typeCode = $this->resolveSubjectTypeCode((string) ($data['type'] ?? 'wajib'));
            $subject->update([
                'school_branch_id' => array_key_exists('school_branch_id', $data) ? $data['school_branch_id'] : $subject->school_branch_id,
                'subject_category_id' => array_key_exists('subject_category_id', $data) ? $data['subject_category_id'] : $subject->subject_category_id,
                'curriculum_id' => $data['curriculum_id'] ?? null,
                'code' => strtoupper($data['code']),
                'name' => $data['name'],
                'type' => $typeCode,
                'hours_per_week' => $hours,
                'order' => $data['order'] ?? 0,
                'is_active' => $data['is_active'] ?? true,
            ]);

            if (isset($data['grade_level_ids']) && is_array($data['grade_level_ids'])) {
                $syncData = [];
                foreach ($data['grade_level_ids'] as $gradeId) {
                    $syncData[$gradeId] = ['hours_per_week' => $hours];
                }
                $subject->gradeLevels()->sync($syncData);
            }

            return $subject;
        });
    }

    /**
     * Delete a subject.
     */
    public function deleteSubject(int $id): void
    {
        $subject = Subject::findOrFail($id);
        $subject->delete();
    }

    /**
     * Resolve a subject type input (existing code or custom label) into a SubjectType code.
     */
    protected function resolveSubjectTypeCode(string $rawType): string
    {
        $trimmed = trim($rawType);
        if ($trimmed === '') {
            return 'wajib';
        }

        $slug = Str::slug($trimmed, '_');
        $existing = SubjectType::where('code', $trimmed)
            ->orWhere('code', $slug)
            ->orWhereRaw('LOWER(name) = ?', [mb_strtolower($trimmed)])
            ->first();

        if ($existing) {
            return $existing->code;
        }

        $code = $slug !== '' ? $slug : 'tipe_' . time();
        $baseCode = $code;
        $suffix = 2;
        while (SubjectType::where('code', $code)->exists()) {
            $code = $baseCode . '_' . $suffix++;
        }

        SubjectType::create([
            'code' => $code,
            'name' => $trimmed,
            'order' => (int) SubjectType::max('order') + 1,
            'is_active' => true,
        ]);

        return $code;
    }
}
