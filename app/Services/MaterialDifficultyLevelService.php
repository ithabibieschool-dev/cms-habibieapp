<?php

namespace App\Services;

use App\Models\MaterialDifficultyLevel;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class MaterialDifficultyLevelService
{
    /**
     * Get difficulty levels optionally filtered by branch.
     */
    public function getLevelsByBranch(?int $branchId = null): Collection
    {
        $query = MaterialDifficultyLevel::query()
            ->withCount('items')
            ->orderBy('rank_order');

        if ($branchId) {
            $query->where('school_branch_id', $branchId);
        }

        return $query->get();
    }

    /**
     * Seed default difficulty levels for a branch.
     */
    public function seedDefaultLevels(int $branchId): Collection
    {
        $defaults = [
            [
                'code' => 'EASY',
                'name' => 'Dasar / Mudah',
                'rank_order' => 1,
                'color_badge' => 'emerald',
                'description' => 'Materi pengantar, konsep fundamental, dan pemahaman dasar.',
            ],
            [
                'code' => 'MEDIUM',
                'name' => 'Menengah / Sedang',
                'rank_order' => 2,
                'color_badge' => 'blue',
                'description' => 'Penerapan rumus, studi kasus standar, dan latihan terpandu.',
            ],
            [
                'code' => 'HARD',
                'name' => 'HOTS / Sulit',
                'rank_order' => 3,
                'color_badge' => 'rose',
                'description' => 'Tingkat analisis mendalam, pemecahan masalah kompleks, dan sintesis materi.',
            ],
            [
                'code' => 'CHALLENGE',
                'name' => 'Pengayaan / Olimpiade',
                'rank_order' => 4,
                'color_badge' => 'purple',
                'description' => 'Materi akselerasi tingkat lanjut, riset mandiri, atau tantangan kompetisi.',
            ],
        ];

        return DB::transaction(function () use ($branchId, $defaults) {
            foreach ($defaults as $preset) {
                MaterialDifficultyLevel::firstOrCreate(
                    [
                        'school_branch_id' => $branchId,
                        'code' => $preset['code'],
                    ],
                    [
                        'name' => $preset['name'],
                        'rank_order' => $preset['rank_order'],
                        'color_badge' => $preset['color_badge'],
                        'description' => $preset['description'],
                        'is_active' => true,
                    ]
                );
            }

            return MaterialDifficultyLevel::where('school_branch_id', $branchId)->orderBy('rank_order')->get();
        });
    }

    /**
     * Create a new difficulty level.
     */
    public function createLevel(array $data): MaterialDifficultyLevel
    {
        return DB::transaction(function () use ($data) {
            if (! isset($data['rank_order'])) {
                $maxRank = MaterialDifficultyLevel::where('school_branch_id', $data['school_branch_id'])->max('rank_order') ?? 0;
                $data['rank_order'] = $maxRank + 1;
            }

            return MaterialDifficultyLevel::create($data);
        });
    }

    /**
     * Update an existing difficulty level.
     */
    public function updateLevel(MaterialDifficultyLevel $level, array $data): MaterialDifficultyLevel
    {
        return DB::transaction(function () use ($level, $data) {
            $level->update($data);
            return $level->fresh();
        });
    }

    /**
     * Delete a difficulty level with safe delete guard.
     */
    public function deleteLevel(MaterialDifficultyLevel $level): bool
    {
        if ($level->items()->exists()) {
            throw ValidationException::withMessages([
                'level' => 'Tingkat kesulitan ini tidak dapat dihapus karena masih digunakan oleh ' . $level->items()->count() . ' item materi.',
            ]);
        }

        return DB::transaction(function () use ($level) {
            return $level->delete();
        });
    }
}

