<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCurriculumCategoryRequest;
use App\Http\Requests\UpdateCurriculumCategoryRequest;
use App\Models\CurriculumCategory;
use App\Services\CurriculumCategoryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CurriculumCategoryController extends Controller
{
    public function __construct(
        protected CurriculumCategoryService $service
    ) {}

    public function store(StoreCurriculumCategoryRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->service->create($validated);

        return redirect()->back()->with('success', 'Kategori kurikulum berhasil ditambahkan.');
    }

    public function update(UpdateCurriculumCategoryRequest $request, CurriculumCategory $curriculumCategory): RedirectResponse
    {
        $validated = $request->validated();

        $this->service->update($curriculumCategory, $validated);

        return redirect()->back()->with('success', 'Kategori kurikulum berhasil diperbarui.');
    }

    public function destroy(CurriculumCategory $curriculumCategory): RedirectResponse
    {
        $this->service->delete($curriculumCategory);

        return redirect()->back()->with('success', 'Kategori kurikulum berhasil dihapus.');
    }
}
