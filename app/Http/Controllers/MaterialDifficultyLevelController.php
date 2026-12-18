<?php

namespace App\Http\Controllers;

use App\Http\Requests\SeedMaterialDifficultyLevelsRequest;
use App\Http\Requests\StoreMaterialDifficultyLevelRequest;
use App\Http\Requests\UpdateMaterialDifficultyLevelRequest;
use App\Models\MaterialDifficultyLevel;
use App\Services\MaterialDifficultyLevelService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class MaterialDifficultyLevelController extends Controller
{
    public function __construct(
        protected MaterialDifficultyLevelService $levelService
    ) {}

    /**
     * Store a new difficulty level.
     */
    public function store(StoreMaterialDifficultyLevelRequest $request): RedirectResponse
    {
        $this->levelService->createLevel($request->validated());

        return redirect()->back()->with('success', 'Tingkat kesulitan materi berhasil ditambahkan.');
    }

    /**
     * Seed default difficulty levels for a branch.
     */
    public function seedDefaults(SeedMaterialDifficultyLevelsRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->levelService->seedDefaultLevels((int) $validated['school_branch_id']);

        return redirect()->back()->with('success', 'Tingkat kesulitan materi standar berhasil dibuat.');
    }

    /**
     * Update an existing difficulty level.
     */
    public function update(UpdateMaterialDifficultyLevelRequest $request, MaterialDifficultyLevel $level): RedirectResponse
    {
        $validated = $request->validated();

        $this->levelService->updateLevel($level, $validated);

        return redirect()->back()->with('success', 'Tingkat kesulitan materi berhasil diperbarui.');
    }

    /**
     * Delete a difficulty level.
     */
    public function destroy(MaterialDifficultyLevel $level): RedirectResponse
    {
        $this->levelService->deleteLevel($level);

        return redirect()->back()->with('success', 'Tingkat kesulitan materi berhasil dihapus.');
    }
}

