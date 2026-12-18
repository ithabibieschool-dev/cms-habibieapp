<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;

class UserService
{
    /**
     * Mengambil daftar pengguna dengan filter dan pagination.
     */
    public function getUsers(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = User::select(['id', 'name', 'email', 'created_at'])
            ->with('roles:id,name')
            ->latest('id');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['role'])) {
            $role = $filters['role'];
            $query->whereHas('roles', function ($q) use ($role) {
                $q->where('name', $role);
            });
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Mengambil statistik ringkas pengguna.
     */
    public function getStats(): array
    {
        $totalUsers = User::count();

        $roleCounts = DB::table('model_has_roles')
            ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('model_type', User::class)
            ->selectRaw("
                COUNT(CASE WHEN roles.name = 'Superadmin' THEN 1 END) as superadmin,
                COUNT(CASE WHEN roles.name = 'Admin' THEN 1 END) as admin,
                COUNT(CASE WHEN roles.name = 'Guru' THEN 1 END) as guru,
                COUNT(CASE WHEN roles.name = 'Karyawan' THEN 1 END) as karyawan,
                COUNT(CASE WHEN roles.name = 'Siswa' THEN 1 END) as siswa,
                COUNT(CASE WHEN roles.name = 'Orang Tua' THEN 1 END) as orang_tua
            ")
            ->first();

        return [
            'total_users' => $totalUsers,
            'total_admin' => (int) ($roleCounts->superadmin ?? 0) + (int) ($roleCounts->admin ?? 0),
            'total_guru_staff' => (int) ($roleCounts->guru ?? 0) + (int) ($roleCounts->karyawan ?? 0),
            'total_siswa' => (int) ($roleCounts->siswa ?? 0),
            'total_orang_tua' => (int) ($roleCounts->orang_tua ?? 0),
        ];
    }

    /**
     * Mengambil daftar seluruh peran (roles) yang tersedia.
     */
    public function getAllRoles(): array
    {
        return Role::orderBy('name')->pluck('name')->toArray();
    }

    /**
     * Membuat akun pengguna baru.
     */
    public function createUser(array $data, ?User $actor = null): User
    {
        if (($data['role'] ?? null) === 'Superadmin' && (!$actor || !$actor->hasRole('Superadmin'))) {
            abort(403, 'Hanya Superadmin yang dapat mengelola akun berlevel Superadmin.');
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
        ]);

        if (!empty($data['role'])) {
            $user->assignRole($data['role']);
        }

        AuditLog::record(
            'CREATE',
            'Manajemen Pengguna',
            "Membuat akun pengguna baru: {$user->name} ({$user->email}) dengan peran: " . ($data['role'] ?? '-'),
            ['user_id' => $user->id, 'email' => $user->email, 'role' => $data['role'] ?? null],
            $actor
        );

        return $user;
    }

    /**
     * Memperbarui profil dan peran pengguna.
     */
    public function updateUser(User $user, array $data, ?User $actor = null): User
    {
        if (($user->hasRole('Superadmin') || ($data['role'] ?? null) === 'Superadmin') && (!$actor || !$actor->hasRole('Superadmin'))) {
            abort(403, 'Hanya Superadmin yang dapat mengelola akun berlevel Superadmin.');
        }

        $updateData = [
            'name' => $data['name'],
            'email' => $data['email'],
        ];

        if (!empty($data['password'])) {
            $updateData['password'] = Hash::make($data['password']);
        }

        $user->update($updateData);

        if (isset($data['role'])) {
            $user->syncRoles([$data['role']]);
        }

        AuditLog::record(
            'UPDATE',
            'Manajemen Pengguna',
            "Memperbarui data akun pengguna: {$user->name} ({$user->email})",
            ['user_id' => $user->id, 'email' => $user->email, 'role' => $data['role'] ?? null],
            $actor
        );

        return $user;
    }

    /**
     * Mereset password akun pengguna oleh Administrator.
     */
    public function resetPassword(User $user, string $newPassword, ?User $actor = null): void
    {
        if ($user->hasRole('Superadmin') && (!$actor || !$actor->hasRole('Superadmin'))) {
            abort(403, 'Hanya Superadmin yang dapat mengelola akun berlevel Superadmin.');
        }

        $user->update([
            'password' => Hash::make($newPassword),
        ]);

        AuditLog::record(
            'UPDATE',
            'Manajemen Pengguna',
            "Mereset kata sandi akun pengguna: {$user->name} ({$user->email})",
            ['user_id' => $user->id, 'email' => $user->email],
            $actor
        );
    }

    /**
     * Menghapus akun pengguna dari sistem.
     */
    public function deleteUser(User $user, User $actor): void
    {
        if ($user->hasRole('Superadmin') && !$actor->hasRole('Superadmin')) {
            abort(403, 'Hanya Superadmin yang dapat mengelola akun berlevel Superadmin.');
        }

        if ($user->id === $actor->id) {
            throw ValidationException::withMessages([
                'user' => 'Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.',
            ]);
        }

        $userName = $user->name;
        $userEmail = $user->email;
        $userId = $user->id;

        $user->delete();

        AuditLog::record(
            'DELETE',
            'Manajemen Pengguna',
            "Menghapus akun pengguna: {$userName} ({$userEmail})",
            ['user_id' => $userId, 'name' => $userName, 'email' => $userEmail],
            $actor
        );
    }
}
