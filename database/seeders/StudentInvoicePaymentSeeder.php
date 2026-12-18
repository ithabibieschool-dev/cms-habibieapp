<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\FeeTariff;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\StudentPayment;
use App\Models\User;
use Illuminate\Database\Seeder;

class StudentInvoicePaymentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $academicYear = AcademicYear::where('is_active', true)->first() ?? AcademicYear::first();
        $user = User::first();
        $students = Student::where('status', 'aktif')->get();

        if ($students->isEmpty() || !$user) {
            return;
        }

        $sppReg = FeeTariff::where('code', 'SPP-SD-REG')->first() ?? FeeTariff::where('fee_type', 'spp_bulanan')->first();
        $sppHs = FeeTariff::where('code', 'SPP-HS-PKTA')->first() ?? FeeTariff::where('learning_type', 'homeschooling')->first();
        $modulTariff = FeeTariff::where('fee_type', 'modul_buku')->first();

        $currentMonth = date('Y-m');
        $prevMonth = date('Y-m', strtotime('-1 month'));

        $student1 = $students->first();
        $student2 = $students->skip(1)->first() ?? $student1;
        $student3 = $students->skip(2)->first() ?? $student1;
        $student4 = $students->skip(3)->first() ?? $student2;

        // 1. Tagihan Lunas (Siswa 1 - SPP Bulan Lalu)
        $inv1 = StudentInvoice::updateOrCreate(
            ['invoice_number' => 'INV-202609-0001'],
            [
                'student_id' => $student1->id,
                'fee_tariff_id' => $sppReg?->id,
                'academic_year_id' => $academicYear?->id,
                'title' => 'SPP Bulanan SD Reguler - ' . $prevMonth,
                'period' => $prevMonth,
                'invoice_date' => date('Y-m-01', strtotime('-1 month')),
                'due_date' => date('Y-m-15', strtotime('-1 month')),
                'total_amount' => $sppReg?->amount ?? 350000,
                'paid_amount' => $sppReg?->amount ?? 350000,
                'remaining_amount' => 0,
                'status' => 'lunas',
                'notes' => 'Pembayaran SPP lunas tepat waktu via loket kasir sekolah.',
            ]
        );

        StudentPayment::updateOrCreate(
            ['payment_number' => 'KWT-202609-0001'],
            [
                'student_invoice_id' => $inv1->id,
                'student_id' => $student1->id,
                'recorded_by' => $user->id,
                'payment_date' => date('Y-m-05', strtotime('-1 month')),
                'amount' => $inv1->total_amount,
                'payment_method' => 'tunai',
                'notes' => 'Pembayaran tunai di loket TU.',
            ]
        );

        // 2. Tagihan Sebagian (Siswa 2 - SPP Bulan Ini)
        $tariff2Amount = $sppHs?->amount ?? 300000;
        $halfAmount = $tariff2Amount / 2;
        $inv2 = StudentInvoice::updateOrCreate(
            ['invoice_number' => 'INV-202610-0002'],
            [
                'student_id' => $student2->id,
                'fee_tariff_id' => $sppHs?->id,
                'academic_year_id' => $academicYear?->id,
                'title' => 'SPP Homeschooling - ' . $currentMonth,
                'period' => $currentMonth,
                'invoice_date' => date('Y-m-01'),
                'due_date' => date('Y-m-15'),
                'total_amount' => $tariff2Amount,
                'paid_amount' => $halfAmount,
                'remaining_amount' => $halfAmount,
                'status' => 'sebagian',
                'notes' => 'Wali murid mencicil 50% terlebih dahulu via transfer bank.',
            ]
        );

        StudentPayment::updateOrCreate(
            ['payment_number' => 'KWT-202610-0002'],
            [
                'student_invoice_id' => $inv2->id,
                'student_id' => $student2->id,
                'recorded_by' => $user->id,
                'payment_date' => date('Y-m-03'),
                'amount' => $halfAmount,
                'payment_method' => 'transfer_bank',
                'reference_number' => 'BCA-981729381',
                'notes' => 'Transfer via BCA m-Banking tahap 1.',
            ]
        );

        // 3. Tagihan Belum Bayar / Jatuh Tempo (Siswa 3 - SPP Bulan Lalu yang Menunggak)
        $inv3Amount = $sppReg?->amount ?? 350000;
        StudentInvoice::updateOrCreate(
            ['invoice_number' => 'INV-202609-0003'],
            [
                'student_id' => $student3->id,
                'fee_tariff_id' => $sppReg?->id,
                'academic_year_id' => $academicYear?->id,
                'title' => 'Tunggakan SPP Reguler - ' . $prevMonth,
                'period' => $prevMonth,
                'invoice_date' => date('Y-m-01', strtotime('-1 month')),
                'due_date' => date('Y-m-10', strtotime('-1 month')),
                'total_amount' => $inv3Amount,
                'paid_amount' => 0,
                'remaining_amount' => $inv3Amount,
                'status' => 'belum_bayar',
                'notes' => 'Menunggak lewat batas tempo 10 September. Menunggu konfirmasi wali murid.',
            ]
        );

        // 4. Tagihan Baru Bulan Ini (Siswa 4 - Modul Pembelajaran Mandiri)
        $modulAmount = $modulTariff?->amount ?? 250000;
        StudentInvoice::updateOrCreate(
            ['invoice_number' => 'INV-202610-0004'],
            [
                'student_id' => $student4->id,
                'fee_tariff_id' => $modulTariff?->id,
                'academic_year_id' => $academicYear?->id,
                'title' => 'Paket Modul Digital & Cetak Semester Ganjil',
                'period' => $currentMonth,
                'invoice_date' => date('Y-m-01'),
                'due_date' => date('Y-m-25'),
                'total_amount' => $modulAmount,
                'paid_amount' => 0,
                'remaining_amount' => $modulAmount,
                'status' => 'belum_bayar',
                'notes' => 'Biaya modul mandiri semester ganjil.',
            ]
        );
    }
}
