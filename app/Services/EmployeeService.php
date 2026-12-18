<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class EmployeeService
{
    /**
     * Get employees list with filters.
     */
    public function getEmployees(?string $type = null, ?string $search = null): Collection
    {
        $query = Employee::with(['user.roles', 'subjects', 'gradeLevels', 'topicLevels.topic'])->orderBy('name');

        if ($type && $type !== 'semua') {
            $query->where('type', $type);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('nip', 'like', "%{$search}%")
                    ->orWhere('nuptk', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        return $query->get();
    }

    /**
     * Create a new employee, optionally creating a user login account.
     *
     * @param array<string, mixed> $data
     */
    public function createEmployee(array $data): Employee
    {
        return DB::transaction(function () use ($data) {
            $userId = null;

            // If email is provided and createUser is checked
            if (!empty($data['email']) && !empty($data['create_user_account'])) {
                $role = match ($data['type']) {
                    'guru' => 'Guru',
                    'kepala_sekolah' => 'Admin',
                    default => 'Karyawan',
                };

                $user = User::create([
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'password' => Hash::make($data['password'] ?? 'password123'),
                ]);

                $user->assignRole($role);
                $userId = $user->id;
            }

            $employee = Employee::create([
                'user_id' => $userId,
                'nip' => $data['nip'] ?? null,
                'nuptk' => $data['nuptk'] ?? null,
                'nik' => $data['nik'] ?? null,
                'name' => $data['name'],
                'gender' => $data['gender'] ?? 'L',
                'type' => $data['type'] ?? 'guru',
                'employment_status' => $data['employment_status'] ?? 'tetap',
                'phone' => $data['phone'] ?? null,
                'email' => $data['email'] ?? null,
                'address' => $data['address'] ?? null,
                'join_date' => $data['join_date'] ?? null,
                'is_active' => $data['is_active'] ?? true,
            ]);

            if (!empty($data['subject_ids']) && is_array($data['subject_ids'])) {
                $employee->subjects()->sync($data['subject_ids']);
            }

            return $employee;
        });
    }

    /**
     * Update an existing employee.
     *
     * @param array<string, mixed> $data
     */
    public function updateEmployee(int $id, array $data): Employee
    {
        return DB::transaction(function () use ($id, $data) {
            $employee = Employee::findOrFail($id);

            // If employee has a user account, keep name and email in sync
            if ($employee->user) {
                $employee->user->update([
                    'name' => $data['name'],
                    'email' => $data['email'] ?? $employee->user->email,
                ]);

                // Update role if type changes
                $role = match ($data['type']) {
                    'guru' => 'Guru',
                    'kepala_sekolah' => 'Admin',
                    default => 'Karyawan',
                };
                $employee->user->syncRoles([$role]);
            }

            $employee->update([
                'nip' => $data['nip'] ?? null,
                'nuptk' => $data['nuptk'] ?? null,
                'nik' => $data['nik'] ?? null,
                'name' => $data['name'],
                'gender' => $data['gender'] ?? 'L',
                'type' => $data['type'] ?? 'guru',
                'employment_status' => $data['employment_status'] ?? 'tetap',
                'phone' => $data['phone'] ?? null,
                'email' => $data['email'] ?? null,
                'address' => $data['address'] ?? null,
                'join_date' => $data['join_date'] ?? null,
                'is_active' => $data['is_active'] ?? true,
            ]);

            if (isset($data['subject_ids']) && is_array($data['subject_ids'])) {
                $employee->subjects()->sync($data['subject_ids']);
            }

            return $employee;
        });
    }

    /**
     * Delete an employee.
     */
    public function deleteEmployee(int $id): void
    {
        DB::transaction(function () use ($id) {
            $employee = Employee::findOrFail($id);

            if ($employee->user) {
                $employee->user->delete();
            }

            $employee->delete();
        });
    }
}
