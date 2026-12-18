<?php

namespace App\Services;

use App\Models\SchoolBranch;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class SchoolBranchService
{
    public function __construct(
        protected SettingService $settingService
    ) {}

    /**
     * Get all school branches and units.
     */
    public function getAllBranches(bool $activeOnly = false): Collection
    {
        $query = SchoolBranch::query();

        if ($activeOnly) {
            $query->where('is_active', true);
        }

        return $query->orderByRaw("CASE WHEN type = 'pusat' THEN 0 ELSE 1 END")
            ->orderBy('name')
            ->get();
    }

    /**
     * Find a branch by ID.
     */
    public function findBranch(int $id): SchoolBranch
    {
        return SchoolBranch::findOrFail($id);
    }

    /**
     * Create a new school branch or tutoring unit.
     *
     * @param array<string, mixed> $data
     */
    public function createBranch(array $data): SchoolBranch
    {
        $code = strtoupper(trim((string) $data['code']));

        return SchoolBranch::create([
            'name' => trim((string) $data['name']),
            'code' => $code,
            'type' => $data['type'] ?? 'cabang_sekolah',
            'curriculum_mode' => $data['curriculum_mode'] ?? 'shared_from_center',
            'address' => $data['address'] ?? null,
            'phone' => $data['phone'] ?? null,
            'email' => $data['email'] ?? null,
            'head_name' => $data['head_name'] ?? null,
            'is_active' => isset($data['is_active']) ? (bool) $data['is_active'] : true,
        ]);
    }

    /**
     * Update an existing branch.
     *
     * @param array<string, mixed> $data
     */
    public function updateBranch(int $id, array $data): SchoolBranch
    {
        $branch = SchoolBranch::findOrFail($id);

        $updateData = [
            'name' => trim((string) $data['name']),
            'type' => $branch->isPusat() ? 'pusat' : ($data['type'] ?? $branch->type),
            'curriculum_mode' => $data['curriculum_mode'] ?? $branch->curriculum_mode,
            'address' => $data['address'] ?? null,
            'phone' => $data['phone'] ?? null,
            'email' => $data['email'] ?? null,
            'head_name' => $data['head_name'] ?? null,
            'is_active' => isset($data['is_active']) ? (bool) $data['is_active'] : $branch->is_active,
        ];

        if (isset($data['code']) && !$branch->isPusat()) {
            $updateData['code'] = strtoupper(trim((string) $data['code']));
        }

        $branch->update($updateData);

        return $branch;
    }

    /**
     * Delete a branch with safe guards.
     */
    public function deleteBranch(int $id): void
    {
        $branch = SchoolBranch::findOrFail($id);

        if ($branch->isPusat()) {
            throw new \Exception('Cabang Utama/Pusat tidak dapat dihapus demi menjaga integritas data sistem.');
        }

        if ($branch->schoolClasses()->exists()) {
            throw new \Exception('Cabang/Unit tidak dapat dihapus karena masih memiliki data rombel/kelas.');
        }

        if ($branch->students()->exists()) {
            throw new \Exception('Cabang/Unit tidak dapat dihapus karena masih memiliki data siswa terdaftar.');
        }

        if ($branch->rooms()->exists()) {
            throw new \Exception('Cabang/Unit tidak dapat dihapus karena masih memiliki data ruangan/fasilitas.');
        }

        $branch->delete();
    }

    /**
     * Assign an employee to a branch with primary flag and optional role.
     */
    public function assignEmployeeToBranch(int $employeeId, int $branchId, bool $isPrimary = false, ?string $role = null): void
    {
        $employee = \App\Models\Employee::findOrFail($employeeId);

        if ($isPrimary) {
            DB::table('branch_employee')
                ->where('employee_id', $employeeId)
                ->update(['is_primary' => false]);
        }

        $employee->branches()->syncWithoutDetaching([
            $branchId => [
                'is_primary' => $isPrimary,
                'role_in_branch' => $role,
            ],
        ]);
    }

    /**
     * Get global institution structure configuration settings.
     *
     * @return array<string, mixed>
     */
    public function getInstitutionStructureSettings(): array
    {
        $totalBranches = SchoolBranch::count();
        $defaultType = $totalBranches > 1 ? 'multi_branch' : 'single';

        $structureType = (string) $this->settingService->get('institution_structure_type', $defaultType);
        $allowCrossTeaching = filter_var($this->settingService->get('allow_cross_branch_teaching', true), FILTER_VALIDATE_BOOLEAN);
        $allowStudentTransfer = filter_var($this->settingService->get('allow_student_branch_transfer', true), FILTER_VALIDATE_BOOLEAN);
        $enableBranchSwitcher = filter_var($this->settingService->get('enable_branch_switcher', $structureType !== 'single'), FILTER_VALIDATE_BOOLEAN);

        $pusat = SchoolBranch::where('type', 'pusat')->first();
        $defaultBranchId = (int) $this->settingService->get('default_branch_id', $pusat?->id ?? 1);

        return [
            'institution_structure_type' => $structureType,
            'allow_cross_branch_teaching' => $allowCrossTeaching,
            'allow_student_branch_transfer' => $allowStudentTransfer,
            'enable_branch_switcher' => $enableBranchSwitcher,
            'default_branch_id' => $defaultBranchId,
        ];
    }

    /**
     * Update global institution structure settings.
     *
     * @param array<string, mixed> $settings
     */
    public function updateInstitutionStructureSettings(array $settings): void
    {
        if (isset($settings['institution_structure_type'])) {
            $this->settingService->set(
                'institution_structure_type',
                $settings['institution_structure_type'],
                'institution',
                'string'
            );
        }

        if (isset($settings['allow_cross_branch_teaching'])) {
            $this->settingService->set(
                'allow_cross_branch_teaching',
                $settings['allow_cross_branch_teaching'] ? 'true' : 'false',
                'institution',
                'boolean'
            );
        }

        if (isset($settings['allow_student_branch_transfer'])) {
            $this->settingService->set(
                'allow_student_branch_transfer',
                $settings['allow_student_branch_transfer'] ? 'true' : 'false',
                'institution',
                'boolean'
            );
        }

        if (isset($settings['enable_branch_switcher'])) {
            $this->settingService->set(
                'enable_branch_switcher',
                $settings['enable_branch_switcher'] ? 'true' : 'false',
                'institution',
                'boolean'
            );
        }

        if (isset($settings['default_branch_id'])) {
            $this->settingService->set(
                'default_branch_id',
                (string) $settings['default_branch_id'],
                'institution',
                'integer'
            );
        }
    }
}

