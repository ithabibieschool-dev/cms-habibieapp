<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSchoolBranchRequest;
use App\Http\Requests\UpdateInstitutionStructureRequest;
use App\Http\Requests\UpdateSchoolBranchRequest;
use App\Models\SchoolBranch;
use App\Services\SchoolBranchService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SchoolBranchController extends Controller
{
    public function __construct(
        protected SchoolBranchService $branchService
    ) {}

    /**
     * Display the branches and institution structure settings.
     */
    public function index(): Response
    {
        $branches = $this->branchService->getAllBranches();
        $structureSettings = $this->branchService->getInstitutionStructureSettings();

        return Inertia::render('Settings/Branches', [
            'branches' => $branches,
            'structureSettings' => $structureSettings,
        ]);
    }

    /**
     * Store a newly created branch or tutoring unit.
     */
    public function store(StoreSchoolBranchRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->branchService->createBranch($validated);

        return redirect()->back()->with('success', 'Cabang/Unit baru berhasil ditambahkan.');
    }

    /**
     * Update an existing branch.
     */
    public function update(UpdateSchoolBranchRequest $request, SchoolBranch $branch): RedirectResponse
    {
        $validated = $request->validated();

        $this->branchService->updateBranch($branch->id, $validated);

        return redirect()->back()->with('success', 'Data cabang/unit berhasil diperbarui.');
    }

    /**
     * Remove the specified branch.
     */
    public function destroy(SchoolBranch $branch): RedirectResponse
    {
        try {
            $this->branchService->deleteBranch($branch->id);

            return redirect()->back()->with('success', 'Cabang/Unit berhasil dihapus.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Update institution structure settings.
     */
    public function updateStructure(UpdateInstitutionStructureRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->branchService->updateInstitutionStructureSettings($validated);

        return redirect()->back()->with('success', 'Pengaturan struktur lembaga berhasil disimpan.');
    }
}

