<?php

namespace App\Http\Controllers;

use App\Http\Requests\ResetUserPasswordRequest;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function __construct(
        protected UserService $userService
    ) {}

    /**
     * Menampilkan daftar pengguna sistem.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'role']);
        $linkables = $this->userService->getLinkableOptions();

        return Inertia::render('System/Users/Index', [
            'users' => $this->userService->getUsers($filters),
            'stats' => $this->userService->getStats(),
            'roles' => $this->userService->getAllRoles(),
            'linkableEmployees' => $linkables['employees'],
            'linkableStudents' => $linkables['students'],
            'filters' => $filters,
        ]);
    }

    /**
     * Menyimpan data pengguna baru.
     */
    public function store(StoreUserRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $actor = $request->user();
        if (($validated['role'] ?? null) === 'Superadmin' && !$actor?->hasRole('Superadmin')) {
            abort(403, 'Hanya Superadmin yang dapat mengelola akun berlevel Superadmin.');
        }

        $this->userService->createUser($validated, $actor);

        return back()->with('success', 'Akun pengguna berhasil ditambahkan.');
    }

    /**
     * Memperbarui profil dan peran pengguna.
     */
    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();

        $actor = $request->user();
        if (($user->hasRole('Superadmin') || ($validated['role'] ?? null) === 'Superadmin') && !$actor?->hasRole('Superadmin')) {
            abort(403, 'Hanya Superadmin yang dapat mengelola akun berlevel Superadmin.');
        }

        $this->userService->updateUser($user, $validated, $actor);

        return back()->with('success', "Data akun pengguna {$user->name} berhasil diperbarui.");
    }

    /**
     * Mereset password akun pengguna.
     */
    public function resetPassword(ResetUserPasswordRequest $request, User $user): RedirectResponse
    {
        $actor = $request->user();
        if ($user->hasRole('Superadmin') && !$actor?->hasRole('Superadmin')) {
            abort(403, 'Hanya Superadmin yang dapat mengelola akun berlevel Superadmin.');
        }

        $validated = $request->validated();

        $this->userService->resetPassword($user, $validated['password'], $actor);

        return back()->with('success', "Kata sandi akun {$user->name} berhasil diatur ulang.");
    }

    /**
     * Menghapus akun pengguna dari sistem.
     */
    public function destroy(Request $request, User $user): RedirectResponse
    {
        $actor = $request->user();
        if ($user->hasRole('Superadmin') && !$actor?->hasRole('Superadmin')) {
            abort(403, 'Hanya Superadmin yang dapat mengelola akun berlevel Superadmin.');
        }

        $this->userService->deleteUser($user, $actor);

        return back()->with('success', 'Akun pengguna berhasil dihapus dari sistem.');
    }
}
