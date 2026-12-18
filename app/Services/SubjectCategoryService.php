<?php

namespace App\Services;

use App\Models\SubjectCategory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SubjectCategoryService
{
    /**
     * Get subject categories optionally filtered by branch.
     */
    public function getCategoriesByBranch(?int $branchId = null): Collection
    {
        $query = SubjectCategory::query()
            ->with(['gradeLevel', 'branch', 'curriculumCategory.curriculum'])
            ->withCount('subjects')
            ->orderBy('order');

        if ($branchId) {
            $query->where('school_branch_id', $branchId);
        }

        return $query->get();
    }

    /**
     * Create a new subject category.
     */
    public function createCategory(array $data): SubjectCategory
    {
        return DB::transaction(function () use ($data) {
            if (! isset($data['order'])) {
                $maxOrder = SubjectCategory::where('school_branch_id', $data['school_branch_id'])->max('order') ?? 0;
                $data['order'] = $maxOrder + 1;
            }

            return SubjectCategory::create($data);
        });
    }

    /**
     * Update an existing subject category.
     */
    public function updateCategory(SubjectCategory $category, array $data): SubjectCategory
    {
        return DB::transaction(function () use ($category, $data) {
            $category->update($data);
            return $category->fresh();
        });
    }

    /**
     * Delete a subject category with safe delete guard.
     */
    public function deleteCategory(SubjectCategory $category): bool
    {
        if ($category->subjects()->exists()) {
            throw ValidationException::withMessages([
                'category' => 'Kategori ini tidak dapat dihapus karena masih digunakan oleh ' . $category->subjects()->count() . ' mata pelajaran aktif.',
            ]);
        }

        return DB::transaction(function () use ($category) {
            return $category->delete();
        });
    }
}

