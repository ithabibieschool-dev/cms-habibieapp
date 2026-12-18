<?php

namespace App\Services;

use App\Models\CurriculumCategory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CurriculumCategoryService
{
    /**
     * Get curriculum categories optionally filtered by curriculum.
     */
    public function getAll(?int $curriculumId = null): Collection
    {
        return CurriculumCategory::query()
            ->with('curriculum:id,name,code')
            ->withCount('subjectCategories')
            ->when($curriculumId, fn ($q) => $q->where(function ($sub) use ($curriculumId) {
                $sub->where('curriculum_id', $curriculumId)->orWhereNull('curriculum_id');
            }))
            ->orderBy('order')
            ->orderBy('id')
            ->get();
    }

    public function create(array $data): CurriculumCategory
    {
        return DB::transaction(function () use ($data) {
            if (!isset($data['order'])) {
                $data['order'] = (CurriculumCategory::max('order') ?? 0) + 1;
            }
            $data['code'] = strtoupper((string) $data['code']);

            return CurriculumCategory::create($data);
        });
    }

    public function update(CurriculumCategory $category, array $data): CurriculumCategory
    {
        return DB::transaction(function () use ($category, $data) {
            if (isset($data['code'])) {
                $data['code'] = strtoupper((string) $data['code']);
            }
            $category->update($data);

            return $category->fresh();
        });
    }

    public function delete(CurriculumCategory $category): bool
    {
        if ($category->subjectCategories()->exists()) {
            throw ValidationException::withMessages([
                'curriculum_category' => 'Kategori kurikulum tidak dapat dihapus karena masih memiliki ' . $category->subjectCategories()->count() . ' kategori mapel.',
            ]);
        }

        return DB::transaction(fn () => $category->delete());
    }
}
