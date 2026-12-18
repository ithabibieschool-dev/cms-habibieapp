<?php

namespace Database\Seeders;

use App\Models\CashAccount;
use App\Models\IncomeCategory;
use Illuminate\Database\Seeder;

class IncomeCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $bankBsi = CashAccount::where('name', 'like', '%BSI%')->orWhere('name', 'like', '%SPP%')->first();
        $bankBca = CashAccount::where('name', 'like', '%BCA%')->orWhere('name', 'like', '%Operasional%')->first();
        $kasTunai = CashAccount::where('type', 'tunai')->first();

        $defaultCategories = [
            [
                'code' => 'INC-SPP',
                'name' => 'Penerimaan SPP & Biaya Pendidikan',
                'type' => 'spp_siswa',
                'default_cash_account_id' => $bankBsi?->id ?? $bankBca?->id,
                'description' => 'Rekening penampung utama pembayaran tagihan SPP, uang pangkal/gedung, dan iuran rutin siswa.',
                'is_active' => true,
            ],
            [
                'code' => 'INC-BOS',
                'name' => 'Dana Bantuan Operasional Sekolah (BOS)',
                'type' => 'bos',
                'default_cash_account_id' => $bankBca?->id ?? $bankBsi?->id,
                'description' => 'Penyaluran dana BOS Reguler dan BOS Kinerja dari pemerintah untuk operasional sekolah.',
                'is_active' => true,
            ],
            [
                'code' => 'INC-HIBAH',
                'name' => 'Hibah, Donasi & Bantuan Yayasan',
                'type' => 'hibah_donasi',
                'default_cash_account_id' => $bankBca?->id,
                'description' => 'Sumbangan sukarela wali murid, donatur alumni, CSR korporasi, serta subsidi langsung yayasan.',
                'is_active' => true,
            ],
            [
                'code' => 'INC-PPDB',
                'name' => 'Biaya Pendaftaran & Formulir PPDB',
                'type' => 'ppdb',
                'default_cash_account_id' => $bankBsi?->id ?? $kasTunai?->id,
                'description' => 'Biaya pembelian formulir pendaftaran, tes observasi/psikotes, dan administrasi calon siswa baru.',
                'is_active' => true,
            ],
            [
                'code' => 'INC-USAHA',
                'name' => 'Pendapatan Unit Usaha & Koperasi',
                'type' => 'unit_usaha',
                'default_cash_account_id' => $kasTunai?->id ?? $bankBca?->id,
                'description' => 'Hasil penjualan seragam sekolah, buku modul mandiri, atribut, serta bagi hasil kantin sekolah.',
                'is_active' => true,
            ],
            [
                'code' => 'INC-LAIN',
                'name' => 'Penerimaan Kas Lain-lain',
                'type' => 'lain_lain',
                'default_cash_account_id' => $kasTunai?->id,
                'description' => 'Penerimaan jasa sewa aula/lapangan, pengembalian kelebihan bayar, atau pendapatan bunga jasa giro bank.',
                'is_active' => true,
            ],
        ];

        foreach ($defaultCategories as $item) {
            IncomeCategory::firstOrCreate(
                ['code' => $item['code']],
                $item
            );
        }
    }
}
