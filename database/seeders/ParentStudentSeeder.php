<?php

namespace Database\Seeders;

use App\Models\ParentStudent;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ParentStudentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $students = Student::where('status', 'aktif')->get();

        if ($students->isEmpty()) {
            return;
        }

        // 1. Akun Orang Tua / Wali Murid
        $parentUser = User::firstOrCreate(
            ['email' => 'ortu@sekolah.sch.id'],
            [
                'name' => 'Bapak Hendra Wijaya (Wali Murid)',
                'password' => Hash::make('password'),
            ]
        );

        $parentUser->assignRole('Orang Tua');

        // Cari anak reguler dan anak homeschooling
        $regularChild = $students->firstWhere('learning_type', 'reguler') ?? $students->first();
        $homeschoolingChild = $students->firstWhere('learning_type', 'homeschooling') ?? $students->skip(1)->first();

        // Hubungkan anak 1 (Reguler)
        if ($regularChild) {
            ParentStudent::updateOrCreate(
                [
                    'parent_user_id' => $parentUser->id,
                    'student_id' => $regularChild->id,
                ],
                [
                    'relationship' => 'ayah',
                    'is_primary' => true,
                    'notes' => 'Kontak utama penanggung jawab wali murid anak kelas reguler.',
                ]
            );
        }

        // Hubungkan anak 2 (Homeschooling)
        if ($homeschoolingChild && $homeschoolingChild->id !== $regularChild->id) {
            ParentStudent::updateOrCreate(
                [
                    'parent_user_id' => $parentUser->id,
                    'student_id' => $homeschoolingChild->id,
                ],
                [
                    'relationship' => 'ayah',
                    'is_primary' => true,
                    'notes' => 'Kontak wali murid pendampingan belajar homeschooling mandiri di rumah.',
                ]
            );
        }
    }
}
