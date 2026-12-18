<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLearningMaterialItemRequest;
use App\Http\Requests\UpdateLearningMaterialItemRequest;
use App\Models\LearningMaterial;
use App\Models\LearningMaterialItem;
use App\Services\LearningMaterialService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class LearningMaterialItemController extends Controller
{
    public function __construct(
        protected LearningMaterialService $materialService
    ) {}

    /**
     * Store a new item under a learning material.
     */
    public function store(StoreLearningMaterialItemRequest $request, LearningMaterial $learningMaterial): RedirectResponse
    {
        $this->materialService->addItem(
            $learningMaterial,
            $request->validated(),
            $request->file('file')
        );

        return redirect()->back()->with('success', 'Sub-materi/konten level berhasil ditambahkan.');
    }

    /**
     * Update an item.
     */
    public function update(UpdateLearningMaterialItemRequest $request, LearningMaterialItem $item): RedirectResponse
    {
        $validated = $request->validated();

        $this->materialService->updateItem($item, $validated, $request->file('file'));

        return redirect()->back()->with('success', 'Sub-materi/konten level berhasil diperbarui.');
    }

    /**
     * Delete an item.
     */
    public function destroy(LearningMaterialItem $item): RedirectResponse
    {
        $this->materialService->deleteItem($item);

        return redirect()->back()->with('success', 'Sub-materi berhasil dihapus.');
    }
}

