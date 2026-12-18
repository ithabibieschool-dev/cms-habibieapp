<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSubjectCategoryRequest;
use App\Http\Requests\UpdateSubjectCategoryRequest;
use App\Models\SubjectCategory;
use App\Services\SubjectCategoryService;
use Illuminate\Http\RedirectResponse;

class SubjectCategoryController extends Controller
{
    public function __construct(
        protected SubjectCategoryService $categoryService
    ) {}

    /**
     * Store a new subject category.
     */
    public function store(StoreSubjectCategoryRequest $request): RedirectResponse
    {
        $this->categoryService->createCategory($request->validated());

        return redirect()->back()->with('success', 'Kategori mata pelajaran berhasil ditambahkan.');
    }

    /**
     * Update an existing subject category.
     */
    public function update(UpdateSubjectCategoryRequest $request, SubjectCategory $category): RedirectResponse
    {
        $this->categoryService->updateCategory($category, $request->validated());

        return redirect()->back()->with('success', 'Kategori mata pelajaran berhasil diperbarui.');
    }

    /**
     * Delete a subject category.
     */
    public function destroy(SubjectCategory $category): RedirectResponse
    {
        $this->categoryService->deleteCategory($category);

        return redirect()->back()->with('success', 'Kategori mata pelajaran berhasil dihapus.');
    }
}

