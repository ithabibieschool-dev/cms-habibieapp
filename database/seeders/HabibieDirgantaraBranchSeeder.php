<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\ClassEnrollment;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class HabibieDirgantaraBranchSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::transaction(function () {
            // 1. Temukan atau pastikan cabang Habibie Dirgantara
            $branch = SchoolBranch::where('code', 'HBB-DGT')->first();
            if (!$branch) {
                $branch = SchoolBranch::create([
                    'name' => 'Habibie Dirgantara',
                    'code' => 'HBB-DGT',
                    'type' => 'cabang_sekolah',
                    'curriculum_mode' => 'independent',
                    'address' => 'Jl Dirgantara, Pekanbaru',
                    'phone' => '081231231',
                    'email' => 'habibiedirgantara@gmail.com',
                    'head_name' => 'Bunda Mira',
                    'is_active' => true,
                ]);
            }

            $activeYear = AcademicYear::where('is_active', true)->first() ?? AcademicYear::first();
            $gradeLevels = GradeLevel::all()->keyBy('level_number');

            // 2. Buat Profil Guru & Karyawan Khusus Cabang Habibie Dirgantara
            $newTeachersData = [
                [
                    'nip' => '198204152011012015',
                    'nuptk' => '5142760662200002',
                    'nik' => '1471015504820001',
                    'name' => 'Mira Astuti, M.Pd.',
                    'gender' => 'P',
                    'type' => 'kepala_sekolah',
                    'employment_status' => 'tetap',
                    'phone' => '08123123101',
                    'email' => 'mira.dirgantara@sekolah.sch.id',
                    'address' => 'Jl. Dirgantara No. 10, Pekanbaru',
                    'role_in_branch' => 'Kepala Cabang',
                    'role' => 'Guru',
                ],
                [
                    'nip' => '199106122016021008',
                    'nuptk' => '6253871773300003',
                    'nik' => '1471021206910002',
                    'name' => 'Ahmad Fauzi, S.Pd.',
                    'gender' => 'L',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '08123123102',
                    'email' => 'fauzi.dirgantara@sekolah.sch.id',
                    'address' => 'Jl. Paus No. 22, Pekanbaru',
                    'role_in_branch' => 'Wali Kelas SD',
                    'role' => 'Guru',
                ],
                [
                    'nip' => '199308252018032011',
                    'nuptk' => '7364982884400004',
                    'nik' => '1471036508930003',
                    'name' => 'Nadia Permata, S.Pd.',
                    'gender' => 'P',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '08123123103',
                    'email' => 'nadia.dirgantara@sekolah.sch.id',
                    'address' => 'Jl. Arifin Achmad No. 45, Pekanbaru',
                    'role_in_branch' => 'Wali Kelas SMP',
                    'role' => 'Guru',
                ],
                [
                    'nip' => '198911042014021006',
                    'nuptk' => '8475093995500005',
                    'nik' => '1471040411890004',
                    'name' => 'Rizky Pratama, M.Pd.',
                    'gender' => 'L',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '08123123104',
                    'email' => 'rizky.dirgantara@sekolah.sch.id',
                    'address' => 'Jl. Garuda Sakti Km 2, Pekanbaru',
                    'role_in_branch' => 'Wali Kelas SMA',
                    'role' => 'Guru',
                ],
                [
                    'nip' => '199502182019032014',
                    'nuptk' => '9586104006600006',
                    'nik' => '1471055802950005',
                    'name' => 'Fitri Wulandari, S.Psi.',
                    'gender' => 'P',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'phone' => '08123123105',
                    'email' => 'fitri.dirgantara@sekolah.sch.id',
                    'address' => 'Jl. Soekarno Hatta No. 88, Pekanbaru',
                    'role_in_branch' => 'Mentor Homeschooling & BK',
                    'role' => 'Guru',
                ],
            ];

            $createdEmployees = [];
            foreach ($newTeachersData as $t) {
                $user = User::firstOrCreate(
                    ['email' => $t['email']],
                    [
                        'name' => $t['name'],
                        'password' => Hash::make('password'),
                    ]
                );

                if ($user->wasRecentlyCreated && !empty($t['role'])) {
                    $user->assignRole($t['role']);
                }

                $employee = Employee::firstOrCreate(
                    ['email' => $t['email']],
                    [
                        'user_id' => $user->id,
                        'nip' => $t['nip'],
                        'nuptk' => $t['nuptk'],
                        'nik' => $t['nik'],
                        'name' => $t['name'],
                        'gender' => $t['gender'],
                        'type' => $t['type'],
                        'employment_status' => $t['employment_status'],
                        'phone' => $t['phone'],
                        'address' => $t['address'],
                        'join_date' => '2026-01-02',
                        'is_active' => true,
                    ]
                );

                // Kaitkan ke Cabang Habibie Dirgantara via pivot branch_employee
                $employee->branches()->syncWithoutDetaching([
                    $branch->id => [
                        'is_primary' => true,
                        'role_in_branch' => $t['role_in_branch'],
                    ],
                ]);

                $createdEmployees[$t['name']] = $employee;
            }

            // 3. Buat Rombongan Belajar (Kelas) Khusus Cabang Habibie Dirgantara
            $classesData = [
                // Jenjang SD
                [
                    'name' => '1-SD Dirgantara',
                    'grade_level_id' => $gradeLevels[1]?->id ?? 1,
                    'capacity' => 25,
                    'homeroom_teacher_id' => $createdEmployees['Ahmad Fauzi, S.Pd.']->id,
                ],
                [
                    'name' => '4-SD Dirgantara',
                    'grade_level_id' => $gradeLevels[4]?->id ?? 4,
                    'capacity' => 25,
                    'homeroom_teacher_id' => $createdEmployees['Ahmad Fauzi, S.Pd.']->id,
                ],
                // Jenjang SMP
                [
                    'name' => '7-SMP Dirgantara',
                    'grade_level_id' => $gradeLevels[7]?->id ?? 7,
                    'capacity' => 30,
                    'homeroom_teacher_id' => $createdEmployees['Nadia Permata, S.Pd.']->id,
                ],
                [
                    'name' => '8-SMP Dirgantara',
                    'grade_level_id' => $gradeLevels[8]?->id ?? 8,
                    'capacity' => 30,
                    'homeroom_teacher_id' => $createdEmployees['Nadia Permata, S.Pd.']->id,
                ],
                // Jenjang SMA
                [
                    'name' => '10-SMA Dirgantara',
                    'grade_level_id' => $gradeLevels[10]?->id ?? 10,
                    'capacity' => 32,
                    'homeroom_teacher_id' => $createdEmployees['Rizky Pratama, M.Pd.']->id,
                ],
                [
                    'name' => '11-SMA Dirgantara',
                    'grade_level_id' => $gradeLevels[11]?->id ?? 11,
                    'capacity' => 32,
                    'homeroom_teacher_id' => $createdEmployees['Rizky Pratama, M.Pd.']->id,
                ],
                // Jalur Homeschooling Mandiri
                [
                    'name' => 'HS Mandiri Dirgantara',
                    'grade_level_id' => $gradeLevels[10]?->id ?? 10,
                    'capacity' => 20,
                    'homeroom_teacher_id' => $createdEmployees['Fitri Wulandari, S.Psi.']->id,
                ],
            ];

            $createdClasses = [];
            foreach ($classesData as $c) {
                $schoolClass = SchoolClass::firstOrCreate(
                    [
                        'name' => $c['name'],
                        'academic_year_id' => $activeYear->id,
                        'school_branch_id' => $branch->id,
                    ],
                    [
                        'grade_level_id' => $c['grade_level_id'],
                        'capacity' => $c['capacity'],
                        'homeroom_teacher_id' => $c['homeroom_teacher_id'],
                    ]
                );

                $createdClasses[$c['name']] = $schoolClass;
            }

            // 4. Buat Sample Siswa Terdaftar di Cabang Habibie Dirgantara
            $sampleStudents = [
                // SD
                [
                    'name' => 'Muhammad Rayyan Al-Ghifari',
                    'gender' => 'L',
                    'nisn' => '0151234001',
                    'nis' => '2610101',
                    'learning_type' => 'reguler',
                    'class_name' => '1-SD Dirgantara',
                    'father_name' => 'Ferry Gunawan',
                    'father_phone' => '081298765401',
                ],
                [
                    'name' => 'Aisyah Putri Humaira',
                    'gender' => 'P',
                    'nisn' => '0151234002',
                    'nis' => '2610102',
                    'learning_type' => 'reguler',
                    'class_name' => '1-SD Dirgantara',
                    'father_name' => 'Bambang Supriyadi',
                    'father_phone' => '081298765402',
                ],
                [
                    'name' => 'Zidan Maulana Malik',
                    'gender' => 'L',
                    'nisn' => '0121234003',
                    'nis' => '2610401',
                    'learning_type' => 'reguler',
                    'class_name' => '4-SD Dirgantara',
                    'father_name' => 'Malik Ibrahim',
                    'father_phone' => '081298765403',
                ],
                // SMP
                [
                    'name' => 'Keisha Az-Zahra',
                    'gender' => 'P',
                    'nisn' => '0091234004',
                    'nis' => '2620701',
                    'learning_type' => 'reguler',
                    'class_name' => '7-SMP Dirgantara',
                    'father_name' => 'Hendra Setiawan',
                    'father_phone' => '081298765404',
                ],
                [
                    'name' => 'Fathir Ar-Rasyid',
                    'gender' => 'L',
                    'nisn' => '0091234005',
                    'nis' => '2620702',
                    'learning_type' => 'reguler',
                    'class_name' => '7-SMP Dirgantara',
                    'father_name' => 'Rasyid Ridho',
                    'father_phone' => '081298765405',
                ],
                // SMA
                [
                    'name' => 'Danendra Arya Wibowo',
                    'gender' => 'L',
                    'nisn' => '0061234006',
                    'nis' => '2631001',
                    'learning_type' => 'reguler',
                    'class_name' => '10-SMA Dirgantara',
                    'father_name' => 'Agus Wibowo',
                    'father_phone' => '081298765406',
                ],
                [
                    'name' => 'Syifa Nabilla Ramadhani',
                    'gender' => 'P',
                    'nisn' => '0061234007',
                    'nis' => '2631002',
                    'learning_type' => 'reguler',
                    'class_name' => '10-SMA Dirgantara',
                    'father_name' => 'Dedi Ramadhan',
                    'father_phone' => '081298765407',
                ],
                // Homeschooling
                [
                    'name' => 'Kenzo Jonathan Pratama',
                    'gender' => 'L',
                    'nisn' => '0061234008',
                    'nis' => '2641001',
                    'learning_type' => 'homeschooling',
                    'class_name' => 'HS Mandiri Dirgantara',
                    'father_name' => 'David Pratama',
                    'father_phone' => '081298765408',
                ],
                [
                    'name' => 'Clarissa Aurelia Putri',
                    'gender' => 'P',
                    'nisn' => '0061234009',
                    'nis' => '2641002',
                    'learning_type' => 'homeschooling',
                    'class_name' => 'HS Mandiri Dirgantara',
                    'father_name' => 'Surya Putra',
                    'father_phone' => '081298765409',
                ],
            ];

            foreach ($sampleStudents as $s) {
                $targetClass = $createdClasses[$s['class_name']] ?? null;

                $student = Student::firstOrCreate(
                    [
                        'nisn' => $s['nisn'],
                    ],
                    [
                        'name' => $s['name'],
                        'gender' => $s['gender'],
                        'nis' => $s['nis'],
                        'learning_type' => $s['learning_type'],
                        'status' => 'aktif',
                        'school_branch_id' => $branch->id,
                        'current_class_id' => $targetClass?->id,
                        'admission_date' => '2026-01-05',
                        'father_name' => $s['father_name'],
                        'father_phone' => $s['father_phone'],
                        'address' => 'Pekanbaru, Riau',
                    ]
                );

                if ($targetClass) {
                    ClassEnrollment::firstOrCreate(
                        [
                            'student_id' => $student->id,
                            'school_class_id' => $targetClass->id,
                            'academic_year_id' => $activeYear->id,
                        ],
                        [
                            'status' => 'aktif',
                            'notes' => 'Pendaftaran Rombel Cabang Dirgantara',
                        ]
                    );
                }
            }
        });
    }
}

