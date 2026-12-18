<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use Illuminate\Database\Seeder;

class FeeTariffSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $academicYear = AcademicYear::where('is_active', true)->first() ?? AcademicYear::first();
        $sd = GradeLevel::where('level_number', 1)->first() ?? GradeLevel::first();
        $smp = GradeLevel::where('level_number', 7)->first() ?? GradeLevel::skip(6)->first();
        $sma = GradeLevel::where('level_number', 10)->first() ?? GradeLevel::skip(9)->first();

        $tariffs = [
            // SPP Bulanan Reguler
            [
                'name' => 'SPP Bulanan SD Reguler',
                'code' => 'SPP-SD-REG',
                'fee_type' => 'spp_bulanan',
                'learning_type' => 'reguler',
                'billing_cycle' => 'bulanan',
                'amount' => 350000,
                'grade_level_id' => $sd?->id,
                'academic_year_id' => $academicYear?->id,
                'description' => 'SPP bulanan wajib untuk siswa jenjang SD kelas reguler tatap muka.',
                'is_active' => true,
            ],
            [
                'name' => 'SPP Bulanan SMP Reguler',
                'code' => 'SPP-SMP-REG',
                'fee_type' => 'spp_bulanan',
                'learning_type' => 'reguler',
                'billing_cycle' => 'bulanan',
                'amount' => 450000,
                'grade_level_id' => $smp?->id,
                'academic_year_id' => $academicYear?->id,
                'description' => 'SPP bulanan wajib untuk siswa jenjang SMP reguler terpadu.',
                'is_active' => true,
            ],
            [
                'name' => 'SPP Bulanan SMA Reguler',
                'code' => 'SPP-SMA-REG',
                'fee_type' => 'spp_bulanan',
                'learning_type' => 'reguler',
                'billing_cycle' => 'bulanan',
                'amount' => 550000,
                'grade_level_id' => $sma?->id,
                'academic_year_id' => $academicYear?->id,
                'description' => 'SPP bulanan wajib untuk siswa jenjang SMA reguler peminatan.',
                'is_active' => true,
            ],

            // SPP Bulanan Homeschooling
            [
                'name' => 'SPP Bulanan Homeschooling Paket A (SD)',
                'code' => 'SPP-HS-PKTA',
                'fee_type' => 'spp_bulanan',
                'learning_type' => 'homeschooling',
                'billing_cycle' => 'bulanan',
                'amount' => 300000,
                'grade_level_id' => $sd?->id,
                'academic_year_id' => $academicYear?->id,
                'description' => 'SPP bulanan program homeschooling mandiri tingkat dasar (pendampingan & LMS).',
                'is_active' => true,
            ],
            [
                'name' => 'SPP Bulanan Homeschooling Paket B (SMP)',
                'code' => 'SPP-HS-PKTB',
                'fee_type' => 'spp_bulanan',
                'learning_type' => 'homeschooling',
                'billing_cycle' => 'bulanan',
                'amount' => 400000,
                'grade_level_id' => $smp?->id,
                'academic_year_id' => $academicYear?->id,
                'description' => 'SPP bulanan program homeschooling mandiri tingkat menengah pertama.',
                'is_active' => true,
            ],
            [
                'name' => 'SPP Bulanan Homeschooling Paket C (SMA)',
                'code' => 'SPP-HS-PKTC',
                'fee_type' => 'spp_bulanan',
                'learning_type' => 'homeschooling',
                'billing_cycle' => 'bulanan',
                'amount' => 500000,
                'grade_level_id' => $sma?->id,
                'academic_year_id' => $academicYear?->id,
                'description' => 'SPP bulanan program homeschooling mandiri tingkat menengah atas & persiapan vokasi/kuliah.',
                'is_active' => true,
            ],

            // Uang Gedung / Sarpras
            [
                'name' => 'Uang Gedung & Pengembangan Fasilitas Belajar',
                'code' => 'SARPRAS-AWAL',
                'fee_type' => 'uang_gedung',
                'learning_type' => 'semua',
                'billing_cycle' => 'sekali_bayar',
                'amount' => 3500000,
                'grade_level_id' => null,
                'academic_year_id' => $academicYear?->id,
                'description' => 'Biaya gedung dan pengembangan sarana teknologi pembelajaran bagi siswa baru.',
                'is_active' => true,
            ],

            // Modul Belajar Mandiri & Buku
            [
                'name' => 'Paket Modul Digital & Cetak Semester Ganjil',
                'code' => 'MODUL-SEM-GANJIL',
                'fee_type' => 'modul_buku',
                'learning_type' => 'homeschooling',
                'billing_cycle' => 'semester',
                'amount' => 250000,
                'grade_level_id' => null,
                'academic_year_id' => $academicYear?->id,
                'description' => 'Paket lengkap modul tematik, lembar kerja siswa, dan akses repository PDF mandiri.',
                'is_active' => true,
            ],

            // Biaya Ujian / Asesmen
            [
                'name' => 'Biaya Ujian Asesmen Nasional & Sertifikasi',
                'code' => 'UJIAN-ASESMEN-TA',
                'fee_type' => 'biaya_ujian',
                'learning_type' => 'semua',
                'billing_cycle' => 'tahunan',
                'amount' => 200000,
                'grade_level_id' => null,
                'academic_year_id' => $academicYear?->id,
                'description' => 'Biaya administrasi penyelenggaraan asesmen akhir tahun dan evaluasi portofolio.',
                'is_active' => true,
            ],

            // Kegiatan Siswa
            [
                'name' => 'Kontribusi Outing Class & Community Project',
                'code' => 'KEG-OUTING-01',
                'fee_type' => 'kegiatan',
                'learning_type' => 'semua',
                'billing_cycle' => 'semester',
                'amount' => 150000,
                'grade_level_id' => null,
                'academic_year_id' => $academicYear?->id,
                'description' => 'Kegiatan studi lapangan interaktif dan project kemasyarakatan siswa.',
                'is_active' => true,
            ],
        ];

        foreach ($tariffs as $tariff) {
            FeeTariff::updateOrCreate(
                ['code' => $tariff['code']],
                $tariff
            );
        }
    }
}
