<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\AdmissionApplication;
use App\Models\AdmissionBatch;
use App\Models\GradeLevel;
use App\Models\User;
use Illuminate\Database\Seeder;

class AdmissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $academicYear = AcademicYear::where('is_active', true)->first() ?: AcademicYear::first();
        $gradeLevel = GradeLevel::first();
        $reviewer = User::whereHas('roles', function ($q) {
            $q->whereIn('name', ['Superadmin', 'Admin', 'Karyawan']);
        })->first() ?: User::first();

        // 1. Gelombang 1 (Sedang Aktif Berjalan)
        $batchActive = AdmissionBatch::updateOrCreate(
            ['batch_code' => 'GEL-2026-1'],
            [
                'academic_year_id' => $academicYear?->id,
                'name' => 'Gelombang 1 - Reguler & Prestasi 2026/2027',
                'start_date' => now()->subDays(10)->toDateString(),
                'end_date' => now()->addDays(20)->toDateString(),
                'quota' => 60,
                'registration_fee' => 0.00,
                'is_active' => true,
                'description' => 'Pendaftaran peserta didik baru gelombang utama untuk jalur reguler dan jalur prestasi minat bakat.',
                'required_documents' => [
                    'akta_kelahiran',
                    'kartu_keluarga',
                    'pas_foto',
                    'rapor_terakhir',
                ],
            ]
        );

        // 2. Gelombang 2 (Akan Datang)
        AdmissionBatch::updateOrCreate(
            ['batch_code' => 'GEL-2026-2'],
            [
                'academic_year_id' => $academicYear?->id,
                'name' => 'Gelombang 2 - Jalur Reguler & Homeschooling',
                'start_date' => now()->addDays(25)->toDateString(),
                'end_date' => now()->addDays(55)->toDateString(),
                'quota' => 40,
                'registration_fee' => 0.00,
                'is_active' => false,
                'description' => 'Pendaftaran gelombang lanjutan untuk kelas reguler dan jalur belajar mandiri terbimbing (homeschooling).',
                'required_documents' => [
                    'akta_kelahiran',
                    'kartu_keluarga',
                    'pas_foto',
                    'surat_keterangan_sehat',
                ],
            ]
        );

        // 3. Sampel Pendaftar 1: Baru Masuk (submitted)
        AdmissionApplication::updateOrCreate(
            ['registration_number' => 'PPDB-2026-0001'],
            [
                'admission_batch_id' => $batchActive->id,
                'target_grade_level_id' => $gradeLevel?->id,
                'learning_type' => 'reguler',
                'name' => 'Ananda Pratama Kusuma',
                'gender' => 'L',
                'birth_place' => 'Jakarta',
                'birth_date' => '2019-05-14',
                'nisn' => '0192837461',
                'nik' => '3171011405190001',
                'religion' => 'Islam',
                'blood_type' => 'O',
                'address' => 'Jl. Kebon Jeruk No. 45, Jakarta Barat',
                'phone' => '081298765432',
                'email' => 'ananda.parent@example.com',
                'previous_school' => 'TK Karakter Pertiwi Jakarta',
                'father_name' => 'Kusuma Hendra, S.T.',
                'father_phone' => '081298765432',
                'father_occupation' => 'Karyawan Swasta',
                'mother_name' => 'Dwi Rahayu, S.Pd.',
                'mother_phone' => '081387654321',
                'mother_occupation' => 'Guru',
                'documents' => [
                    ['key' => 'akta_kelahiran', 'title' => 'Akta Kelahiran', 'path' => null, 'verified' => false],
                    ['key' => 'kartu_keluarga', 'title' => 'Kartu Keluarga', 'path' => null, 'verified' => false],
                    ['key' => 'pas_foto', 'title' => 'Pas Foto 3x4', 'path' => null, 'verified' => false],
                ],
                'custom_fields' => [
                    'minat_bakat' => 'Robotik & Menggambar',
                    'riwayat_kesehatan' => 'Alergi debu ringan',
                    'kebutuhan_khusus' => 'Tidak ada',
                ],
                'status' => 'submitted',
            ]
        );

        // 4. Sampel Pendaftar 2: Sedang Diverifikasi (under_review)
        AdmissionApplication::updateOrCreate(
            ['registration_number' => 'PPDB-2026-0002'],
            [
                'admission_batch_id' => $batchActive->id,
                'target_grade_level_id' => $gradeLevel?->id,
                'learning_type' => 'homeschooling',
                'name' => 'Bella Safitri',
                'gender' => 'P',
                'birth_place' => 'Bandung',
                'birth_date' => '2018-09-22',
                'nisn' => '0189283745',
                'nik' => '3273012209180002',
                'religion' => 'Islam',
                'blood_type' => 'A',
                'address' => 'Jl. Dago Asri No. 12, Bandung',
                'phone' => '081311223344',
                'email' => 'bella.safitri@example.com',
                'previous_school' => 'Homeschooling Mandiri Balita',
                'father_name' => 'Deni Safitra',
                'father_phone' => '081311223344',
                'father_occupation' => 'Wiraswasta / Desainer Grafis',
                'mother_name' => 'Siti Nurhaliza',
                'mother_phone' => '081322334455',
                'mother_occupation' => 'Ibu Rumah Tangga',
                'documents' => [
                    ['key' => 'akta_kelahiran', 'title' => 'Akta Kelahiran', 'path' => null, 'verified' => true],
                    ['key' => 'kartu_keluarga', 'title' => 'Kartu Keluarga', 'path' => null, 'verified' => true],
                    ['key' => 'pas_foto', 'title' => 'Pas Foto 3x4', 'path' => null, 'verified' => true],
                ],
                'custom_fields' => [
                    'minat_bakat' => 'Musik Piano & Coding Scratch',
                    'riwayat_kesehatan' => 'Sehat prima',
                    'kebutuhan_khusus' => 'Jalur belajar mandiri fleksibel (Homeschooling)',
                ],
                'status' => 'under_review',
                'reviewer_id' => $reviewer?->id,
                'review_notes' => 'Dokumen fisik lengkap dan valid. Menunggu sesi observasi kesiapan belajar online.',
            ]
        );

        // 5. Sampel Pendaftar 3: Lolos Diterima (accepted - siap dikonversi ke Buku Induk)
        AdmissionApplication::updateOrCreate(
            ['registration_number' => 'PPDB-2026-0003'],
            [
                'admission_batch_id' => $batchActive->id,
                'target_grade_level_id' => $gradeLevel?->id,
                'learning_type' => 'reguler',
                'name' => 'Cakra Wijaya Kusuma',
                'gender' => 'L',
                'birth_place' => 'Surabaya',
                'birth_date' => '2019-02-10',
                'nisn' => '0191234567',
                'nik' => '3578011002190003',
                'religion' => 'Islam',
                'blood_type' => 'B',
                'address' => 'Jl. Manyar Indah No. 88, Surabaya',
                'phone' => '081233445566',
                'email' => 'cakra.parent@example.com',
                'previous_school' => 'TK Tunas Bangsa Surabaya',
                'father_name' => 'Bambang Wijaya',
                'father_phone' => '081233445566',
                'father_occupation' => 'PNS / ASN',
                'mother_name' => 'Endang Lestari',
                'mother_phone' => '081244556677',
                'mother_occupation' => 'Dokter Gigi',
                'documents' => [
                    ['key' => 'akta_kelahiran', 'title' => 'Akta Kelahiran', 'path' => null, 'verified' => true],
                    ['key' => 'kartu_keluarga', 'title' => 'Kartu Keluarga', 'path' => null, 'verified' => true],
                    ['key' => 'pas_foto', 'title' => 'Pas Foto 3x4', 'path' => null, 'verified' => true],
                    ['key' => 'rapor_terakhir', 'title' => 'Rapor TK', 'path' => null, 'verified' => true],
                ],
                'custom_fields' => [
                    'minat_bakat' => 'Sains & Olahraga Renang',
                    'riwayat_kesehatan' => 'Tidak ada riwayat penyakit berat',
                    'kebutuhan_khusus' => 'Tidak ada',
                ],
                'status' => 'accepted',
                'reviewer_id' => $reviewer?->id,
                'review_notes' => 'Lolos asesmen kematangan motorik dan observasi minat belajar dengan nilai sangat memuaskan.',
                'assessment_score' => 92.50,
            ]
        );
    }
}
