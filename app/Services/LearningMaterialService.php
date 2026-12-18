<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\LearningMaterial;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class LearningMaterialService
{
    /**
     * Get paginated learning materials with filters.
     */
    public function getMaterials(array $filters = [], int $perPage = 12): LengthAwarePaginator
    {
        $query = LearningMaterial::with([
            'subject.category',
            'schoolClass.gradeLevel',
            'gradeLevel',
            'uploader',
            'items.difficultyLevel',
            'branch',
        ])
        ->orderBy('order')
        ->latest('created_at');

        if (!empty($filters['branch_id'])) {
            $query->where('school_branch_id', $filters['branch_id']);
        }

        // Jika pengguna adalah siswa, batasi akses materi sesuai kelas dan tingkatannya saja
        $currentUser = auth()->user();
        if ($currentUser && $currentUser->hasRole('Siswa')) {
            $student = \App\Models\Student::with('currentClass')->where('user_id', $currentUser->id)->first();
            if ($student) {
                $query->where('is_published', true);
                app(AcademicPlacementService::class)->applyStudentPlacementFilter($query, $student);
            }
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhereHas('subject', function (Builder $sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%")
                         ->orWhere('code', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['subject_id'])) {
            $query->where('subject_id', (int) $filters['subject_id']);
        }

        if (!empty($filters['type']) && in_array($filters['type'], ['dokumen', 'video', 'artikel', 'tautan'])) {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['grade_level_id'])) {
            $query->where('grade_level_id', (int) $filters['grade_level_id']);
        }

        if (!empty($filters['school_class_id'])) {
            $query->where('school_class_id', (int) $filters['school_class_id']);
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Get summary statistics of learning materials.
     */
    public function getStats(?int $subjectId = null): array
    {
        $query = LearningMaterial::query();
        if ($subjectId) {
            $query->where('subject_id', $subjectId);
        }

        $stats = (clone $query)->toBase()
            ->selectRaw("
                COUNT(*) as total,
                COUNT(CASE WHEN type = 'dokumen' THEN 1 END) as dokumen,
                COUNT(CASE WHEN type = 'video' THEN 1 END) as video,
                COUNT(CASE WHEN type = 'artikel' THEN 1 END) as artikel,
                COUNT(CASE WHEN type = 'tautan' THEN 1 END) as tautan
            ")
            ->first();

        return [
            'total' => (int) ($stats->total ?? 0),
            'dokumen' => (int) ($stats->dokumen ?? 0),
            'video' => (int) ($stats->video ?? 0),
            'artikel' => (int) ($stats->artikel ?? 0),
            'tautan' => (int) ($stats->tautan ?? 0),
        ];
    }

    /**
     * Create a new learning material.
     */
    public function createMaterial(array $data, ?UploadedFile $file, int $userId): LearningMaterial
    {
        $activeYear = AcademicYear::where('is_active', true)->first();

        $filePath = null;
        $fileName = null;
        $fileType = null;
        $fileSize = null;

        if ($file && $file->isValid()) {
            $fileName = $file->getClientOriginalName();
            $fileType = $file->getClientOriginalExtension();
            $fileSize = $file->getSize();
            $filePath = $file->store('materials', 'public');
        }

        return LearningMaterial::create([
            'school_branch_id' => $data['school_branch_id'] ?? null,
            'subject_id' => $data['subject_id'],
            'school_class_id' => !empty($data['school_class_id']) ? $data['school_class_id'] : null,
            'grade_level_id' => !empty($data['grade_level_id']) ? $data['grade_level_id'] : null,
            'uploaded_by' => $userId,
            'academic_year_id' => $data['academic_year_id'] ?? $activeYear?->id,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'type' => $data['type'],
            'file_path' => $filePath,
            'file_name' => $fileName,
            'file_type' => $fileType,
            'file_size' => $fileSize,
            'external_url' => $data['external_url'] ?? null,
            'content' => $data['content'] ?? null,
            'order' => (int) ($data['order'] ?? 0),
            'is_published' => isset($data['is_published']) ? (bool) $data['is_published'] : true,
        ]);
    }

    /**
     * Add a difficulty level item to a learning material.
     */
    public function addItem(LearningMaterial $material, array $data, ?UploadedFile $file = null): \App\Models\LearningMaterialItem
    {
        $filePath = null;
        $fileName = null;
        $fileType = null;
        $fileSize = null;

        if ($file && $file->isValid()) {
            $fileName = $file->getClientOriginalName();
            $fileType = $file->getClientOriginalExtension();
            $fileSize = $file->getSize();
            $filePath = $file->store('materials/items', 'public');
        }

        if (! isset($data['order'])) {
            $maxOrder = $material->items()->max('order') ?? 0;
            $data['order'] = $maxOrder + 1;
        }

        return $material->items()->create([
            'material_difficulty_level_id' => $data['material_difficulty_level_id'],
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'type' => $data['type'] ?? 'dokumen',
            'file_path' => $filePath,
            'file_name' => $fileName,
            'file_type' => $fileType,
            'file_size' => $fileSize,
            'external_url' => $data['external_url'] ?? null,
            'content' => $data['content'] ?? null,
            'order' => (int) $data['order'],
            'requires_previous_level' => (bool) ($data['requires_previous_level'] ?? false),
            'is_published' => isset($data['is_published']) ? (bool) $data['is_published'] : true,
        ]);
    }

    /**
     * Update an item.
     */
    public function updateItem(\App\Models\LearningMaterialItem $item, array $data, ?UploadedFile $file = null): \App\Models\LearningMaterialItem
    {
        $filePath = $item->file_path;
        $fileName = $item->file_name;
        $fileType = $item->file_type;
        $fileSize = $item->file_size;

        if ($file && $file->isValid()) {
            if ($item->file_path && Storage::disk('public')->exists($item->file_path)) {
                Storage::disk('public')->delete($item->file_path);
            }
            $fileName = $file->getClientOriginalName();
            $fileType = $file->getClientOriginalExtension();
            $fileSize = $file->getSize();
            $filePath = $file->store('materials/items', 'public');
        }

        $item->update([
            'material_difficulty_level_id' => $data['material_difficulty_level_id'] ?? $item->material_difficulty_level_id,
            'title' => $data['title'] ?? $item->title,
            'description' => $data['description'] ?? $item->description,
            'type' => $data['type'] ?? $item->type,
            'file_path' => $filePath,
            'file_name' => $fileName,
            'file_type' => $fileType,
            'file_size' => $fileSize,
            'external_url' => $data['external_url'] ?? $item->external_url,
            'content' => $data['content'] ?? $item->content,
            'order' => isset($data['order']) ? (int) $data['order'] : $item->order,
            'requires_previous_level' => isset($data['requires_previous_level']) ? (bool) $data['requires_previous_level'] : $item->requires_previous_level,
            'is_published' => isset($data['is_published']) ? (bool) $data['is_published'] : $item->is_published,
        ]);

        return $item->fresh();
    }

    /**
     * Delete an item.
     */
    public function deleteItem(\App\Models\LearningMaterialItem $item): bool
    {
        if ($item->file_path && Storage::disk('public')->exists($item->file_path)) {
            Storage::disk('public')->delete($item->file_path);
        }

        return (bool) $item->delete();
    }

    /**
     * Update an existing learning material.
     */
    public function updateMaterial(LearningMaterial $material, array $data, ?UploadedFile $file): LearningMaterial
    {
        $filePath = $material->file_path;
        $fileName = $material->file_name;
        $fileType = $material->file_type;
        $fileSize = $material->file_size;

        if ($file && $file->isValid()) {
            if ($material->file_path && Storage::disk('public')->exists($material->file_path)) {
                Storage::disk('public')->delete($material->file_path);
            }
            $fileName = $file->getClientOriginalName();
            $fileType = $file->getClientOriginalExtension();
            $fileSize = $file->getSize();
            $filePath = $file->store('materials', 'public');
        }

        $material->update([
            'subject_id' => $data['subject_id'] ?? $material->subject_id,
            'school_class_id' => array_key_exists('school_class_id', $data) ? ($data['school_class_id'] ?: null) : $material->school_class_id,
            'grade_level_id' => array_key_exists('grade_level_id', $data) ? ($data['grade_level_id'] ?: null) : $material->grade_level_id,
            'title' => $data['title'] ?? $material->title,
            'description' => $data['description'] ?? $material->description,
            'type' => $data['type'] ?? $material->type,
            'file_path' => $filePath,
            'file_name' => $fileName,
            'file_type' => $fileType,
            'file_size' => $fileSize,
            'external_url' => $data['external_url'] ?? $material->external_url,
            'content' => $data['content'] ?? $material->content,
            'order' => isset($data['order']) ? (int) $data['order'] : $material->order,
            'is_published' => isset($data['is_published']) ? (bool) $data['is_published'] : $material->is_published,
        ]);

        return $material;
    }

    /**
     * Delete a learning material and its attached file.
     */
    public function deleteMaterial(LearningMaterial $material): bool
    {
        if ($material->file_path && Storage::disk('public')->exists($material->file_path)) {
            Storage::disk('public')->delete($material->file_path);
        }

        return (bool) $material->delete();
    }
}
