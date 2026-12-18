<?php

namespace Database\Seeders;

use App\Models\Employee;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EmployeeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::transaction(function () {
            // Sample Teachers & Staff
            $employees = [
                [
                    'nip' => '197501012000031001',
                    'nuptk' => '1234567890123456',
                    'nik' => '3201010101750001',
                    'name' => 'Dr. H. Ahmad Dahlan, M.Pd.',
                    'gender' => 'L',
                    'type' => 'kepala_sekolah',
                    'employment_status' => 'tetap',
                    'phone' => '081234567890',
                    'email' => 'ahmad.dahlan@sekolah.sch.id',
                    'address' => 'Jl. Merpati No. 12, Nusantara',
                    'join_date' => '2015-01-01',
                    'subjects' => [],
                    'role' => 'Admin',
                ],
                [
                    'nip' => '198505122010012020',
                    'nuptk' => '2345678901234567',
                    'nik' => '3201015205850002',
                    'name' => 'Siti Rahmawati, S.Pd.',
                    'gender' => 'P',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '081234567891',
                    'email' => 'siti.rahmawati@sekolah.sch.id',
                    'address' => 'Jl. Kenanga No. 5, Nusantara',
                    'join_date' => '2018-07-15',
                    'subjects' => ['MTK-01'],
                    'role' => 'Guru',
                ],
                [
                    'nip' => '199008202015021003',
                    'nuptk' => '3456789012345678',
                    'nik' => '3201012008900003',
                    'name' => 'Budi Santoso, S.Pd.',
                    'gender' => 'L',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '081234567892',
                    'email' => 'budi.santoso@sekolah.sch.id',
                    'address' => 'Jl. Mawar No. 8, Nusantara',
                    'join_date' => '2019-07-15',
                    'subjects' => ['BIN-01'],
                    'role' => 'Guru',
                ],
                [
                    'nip' => null,
                    'nuptk' => '4567890123456789',
                    'nik' => '3201016510920004',
                    'name' => 'Nurul Hidayah, M.Si.',
                    'gender' => 'P',
                    'type' => 'guru',
                    'employment_status' => 'kontrak',
                    'phone' => '081234567893',
                    'email' => 'nurul.hidayah@sekolah.sch.id',
                    'address' => 'Jl. Melati No. 15, Nusantara',
                    'join_date' => '2021-01-10',
                    'subjects' => ['IPA-01'],
                    'role' => 'Guru',
                ],
                [
                    'nip' => null,
                    'nuptk' => '5678901234567890',
                    'nik' => '3201011504950005',
                    'name' => 'Dimas Arya, S.Kom.',
                    'gender' => 'L',
                    'type' => 'guru',
                    'employment_status' => 'kontrak',
                    'phone' => '081234567894',
                    'email' => 'dimas.arya@sekolah.sch.id',
                    'address' => 'Jl. Cempaka No. 22, Nusantara',
                    'join_date' => '2022-07-15',
                    'subjects' => ['TIK-01', 'IEP-01'],
                    'role' => 'Guru',
                ],
                [
                    'nip' => '199503152020012005',
                    'nuptk' => null,
                    'nik' => '3201015503950006',
                    'name' => 'Dewi Anggraini, A.Md.',
                    'gender' => 'P',
                    'type' => 'staf',
                    'employment_status' => 'tetap',
                    'phone' => '081234567895',
                    'email' => 'dewi.anggraini@sekolah.sch.id',
                    'address' => 'Jl. Anggrek No. 3, Nusantara',
                    'join_date' => '2020-03-01',
                    'subjects' => [],
                    'role' => 'Karyawan',
                ],
            ];

            foreach ($employees as $data) {
                // Auto create user account for login
                $user = User::firstOrCreate(
                    ['email' => $data['email']],
                    [
                        'name' => $data['name'],
                        'password' => bcrypt('password'),
                    ]
                );

                if (!empty($data['role'])) {
                    $user->syncRoles([$data['role']]);
                }

                $employee = Employee::firstOrCreate(
                    ['email' => $data['email']],
                    [
                        'user_id' => $user->id,
                        'nip' => $data['nip'],
                        'nuptk' => $data['nuptk'],
                        'nik' => $data['nik'],
                        'name' => $data['name'],
                        'gender' => $data['gender'],
                        'type' => $data['type'],
                        'employment_status' => $data['employment_status'],
                        'phone' => $data['phone'],
                        'address' => $data['address'],
                        'join_date' => $data['join_date'],
                        'is_active' => true,
                    ]
                );

                if (!empty($data['subjects'])) {
                    $subjectIds = Subject::whereIn('code', $data['subjects'])->pluck('id');
                    $employee->subjects()->sync($subjectIds);
                }
            }
        });
    }
}
