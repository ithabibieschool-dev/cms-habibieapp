<?php

namespace Database\Seeders;

use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\ExpenseCategory;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class CashAndExpenseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Akun Kas / Bank
        $kasBendahara = CashAccount::firstOrCreate(
            ['name' => 'Kas Tunai Bendahara'],
            [
                'type' => 'tunai',
                'bank_name' => null,
                'account_number' => null,
                'account_holder' => 'Bendahara Sekolah',
                'initial_balance' => 5000000,
                'current_balance' => 5000000,
                'is_active' => true,
                'notes' => 'Kas kecil untuk operasional harian dan pembayaran tunai langsung di kantor.',
            ]
        );

        $bankBca = CashAccount::firstOrCreate(
            ['name' => 'Bank BCA Operasional Yayasan'],
            [
                'type' => 'bank',
                'bank_name' => 'BCA',
                'account_number' => '8720192831',
                'account_holder' => 'Yayasan Pendidikan Sekolah',
                'initial_balance' => 50000000,
                'current_balance' => 50000000,
                'is_active' => true,
                'notes' => 'Rekening giro utama untuk pengeluaran utilitas, sewa, dan beban yayasan.',
            ]
        );

        $bankBsi = CashAccount::firstOrCreate(
            ['name' => 'Bank BSI Penampung SPP'],
            [
                'type' => 'bank',
                'bank_name' => 'BSI',
                'account_number' => '7182938475',
                'account_holder' => 'Sekolah Karakter Bangsa',
                'initial_balance' => 30000000,
                'current_balance' => 30000000,
                'is_active' => true,
                'notes' => 'Rekening penampung transfer pembayaran tagihan SPP dan uang pendaftaran siswa.',
            ]
        );

        // 2. Kategori Pos Beban Pengeluaran
        $categories = [
            [
                'code' => 'EXP-UTL',
                'name' => 'Utilitas (Listrik, Air & Internet)',
                'type' => 'operasional',
                'description' => 'Tagihan bulanan PLN token/pasca, air PDAM, dan koneksi internet serat optik fiber sekolah.',
            ],
            [
                'code' => 'EXP-SWG',
                'name' => 'Sewa Gedung & Sarana Belajar',
                'type' => 'operasional',
                'description' => 'Beban sewa gedung kampus, aula, atau sewa fasilitas olahraga luar ruangan.',
            ],
            [
                'code' => 'EXP-ATK',
                'name' => 'Pengadaan ATK, Modul & Cetak',
                'type' => 'operasional',
                'description' => 'Kertas ujian, spidol whiteboard, toner printer, pencetakan modul belajar mandiri, dan lembar rapor.',
            ],
            [
                'code' => 'EXP-HRD',
                'name' => 'Gaji Pokok & Honor Sesi Mengajar',
                'type' => 'gaji_honor',
                'description' => 'Kompensasi bulanan staf administrasi serta honor sesi jam terbang guru dan mentor homeschooling.',
            ],
            [
                'code' => 'EXP-KGT',
                'name' => 'Kegiatan Siswa, Ekskul & Field Trip',
                'type' => 'kegiatan_siswa',
                'description' => 'Alokasi dana kegiatan luar kelas, kunjungan edukasi, perlombaan akademik, dan perlengkapan pentas seni.',
            ],
            [
                'code' => 'EXP-SRN',
                'name' => 'Belanja Sarana & Inventaris Lab',
                'type' => 'modal_aset',
                'description' => 'Pembelian unit komputer lab, proyektor, AC kelas, atau renovasi fasilitas ruang belajar.',
            ],
            [
                'code' => 'EXP-KNS',
                'name' => 'Konsumsi Rapat & Pelayanan Tamu',
                'type' => 'operasional',
                'description' => 'Penyediaan konsumsi harian guru piket, rapat wali murid, dan jamuan tamu dinas/yayasan.',
            ],
            [
                'code' => 'EXP-LNN',
                'name' => 'Beban Operasional Lain-lain',
                'type' => 'lain_lain',
                'description' => 'Biaya tak terduga, perbaikan mendesak pipa air/listrik, atau sumbangan sosial lingkungan.',
            ],
        ];

        $categoryMap = [];
        foreach ($categories as $cat) {
            $created = ExpenseCategory::firstOrCreate(
                ['code' => $cat['code']],
                $cat
            );
            $categoryMap[$cat['code']] = $created;
        }

        // 3. Sampel Transaksi Buku Kas Umum
        $adminUser = User::where('email', 'admin@sekolah.sch.id')->first() ?? User::first();
        $adminId = $adminUser?->id;
        $today = Carbon::today();

        $sampleTransactions = [
            // Pengeluaran 1: Pembayaran Listrik & Internet Sekolah
            [
                'transaction_number' => 'BKK-202610-0001',
                'cash_account_id' => $bankBca->id,
                'type' => 'out',
                'expense_category_id' => $categoryMap['EXP-UTL']->id,
                'source_type' => 'operational',
                'transaction_date' => $today->copy()->subDays(12)->toDateString(),
                'amount' => 2450000,
                'payment_method' => 'transfer_bank',
                'recipient_or_payer' => 'PT Telkom Indonesia & PLN',
                'reference_number' => 'INV-PLN-TELKOM-OKT',
                'description' => 'Pembayaran tagihan listrik PLN daya 11.000 VA dan langganan Indihome 200 Mbps bulan berjalan.',
                'recorded_by' => $adminId,
            ],
            // Pengeluaran 2: Pembelian ATK & Kertas Ujian
            [
                'transaction_number' => 'BKK-202610-0002',
                'cash_account_id' => $kasBendahara->id,
                'type' => 'out',
                'expense_category_id' => $categoryMap['EXP-ATK']->id,
                'source_type' => 'operational',
                'transaction_date' => $today->copy()->subDays(8)->toDateString(),
                'amount' => 850000,
                'payment_method' => 'tunai',
                'recipient_or_payer' => 'Toko Buku & ATK Bintang Jaya',
                'reference_number' => 'NOTA-8921',
                'description' => 'Pembelian 10 rim kertas A4 80gr, spidol whiteboard 2 lusin, dan refill tinta printer kantor.',
                'recorded_by' => $adminId,
            ],
            // Penerimaan Kas Masuk: Hibah / Bantuan Donasi Pendidikan
            [
                'transaction_number' => 'BKM-202610-0001',
                'cash_account_id' => $bankBca->id,
                'type' => 'in',
                'expense_category_id' => null,
                'source_type' => 'donation_grant',
                'transaction_date' => $today->copy()->subDays(5)->toDateString(),
                'amount' => 15000000,
                'payment_method' => 'transfer_bank',
                'recipient_or_payer' => 'Donatur H. Ahmad Faisal & Alumni',
                'reference_number' => 'TRF-BCA-98102',
                'description' => 'Penerimaan dana hibah peduli pendidikan untuk subsidi silang SPP siswa berprestasi prasejahtera.',
                'recorded_by' => $adminId,
            ],
            // Pengeluaran 3: Perawatan AC & Penggantian Filter
            [
                'transaction_number' => 'BKK-202610-0003',
                'cash_account_id' => $kasBendahara->id,
                'type' => 'out',
                'expense_category_id' => $categoryMap['EXP-SRN']->id,
                'source_type' => 'asset_purchase',
                'transaction_date' => $today->copy()->subDays(2)->toDateString(),
                'amount' => 600000,
                'payment_method' => 'tunai',
                'recipient_or_payer' => 'CV Sejuk Mandiri Teknik',
                'reference_number' => 'SRV-AC-102',
                'description' => 'Servis berkala, cuci AC, dan isi freon untuk 4 unit AC ruang kelas dan laboratorium komputer.',
                'recorded_by' => $adminId,
            ],
            // Pengeluaran 4: Konsumsi Rapat Koordinasi Kurikulum
            [
                'transaction_number' => 'BKK-202610-0004',
                'cash_account_id' => $kasBendahara->id,
                'type' => 'out',
                'expense_category_id' => $categoryMap['EXP-KNS']->id,
                'source_type' => 'operational',
                'transaction_date' => $today->copy()->subDay()->toDateString(),
                'amount' => 375000,
                'payment_method' => 'tunai',
                'recipient_or_payer' => 'Katering Ibu Sari',
                'reference_number' => 'NOTA-KTR-44',
                'description' => 'Penyediaan snack dan makan siang rapat koordinasi persiapan asesmen tengah semester bersama seluruh pendidik.',
                'recorded_by' => $adminId,
            ],
        ];

        foreach ($sampleTransactions as $tx) {
            CashTransaction::firstOrCreate(
                ['transaction_number' => $tx['transaction_number']],
                $tx
            );
        }

        // Kalkulasi update saldo berjalan pada akun kas
        foreach ([$kasBendahara, $bankBca, $bankBsi] as $acc) {
            $totalIn = CashTransaction::where('cash_account_id', $acc->id)->where('type', 'in')->sum('amount');
            $totalOut = CashTransaction::where('cash_account_id', $acc->id)->where('type', 'out')->sum('amount');
            $acc->current_balance = $acc->initial_balance + $totalIn - $totalOut;
            $acc->save();
        }
    }
}
