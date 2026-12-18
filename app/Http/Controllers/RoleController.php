<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateRolePermissionsRequest;
use App\Services\RoleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function __construct(
        protected RoleService $roleService
    ) {}

    /**
     * Menampilkan antarmuka manajemen matriks peran & izin.
     */
    public function index(Request $request): Response
    {
        // Otorisasi: Harus memiliki izin roles.manage atau Superadmin
        if (! $request->user()->can('roles.manage')) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengelola peran dan izin sistem.');
        }

        return Inertia::render('System/Roles/Index', [
            'roles' => $this->roleService->getRolesData(),
            'groupedPermissions' => $this->roleService->getGroupedPermissions(),
        ]);
    }

    /**
     * Memperbarui daftar izin untuk peran tertentu.
     */
    public function update(UpdateRolePermissionsRequest $request, Role $role): RedirectResponse
    {
        $validated = $request->validated();

        $this->roleService->syncRolePermissions($role, $validated['permissions']);

        return redirect()->back()->with('success', "Hak akses untuk peran '{$role->name}' berhasil diperbarui.");
    }
}
