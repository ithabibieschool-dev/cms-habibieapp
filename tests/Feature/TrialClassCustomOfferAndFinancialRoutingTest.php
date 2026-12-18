<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CashAccount;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\IncomeCategory;
use App\Models\SchoolClass;
use App\Models\StudentInvoice;
use App\Models\TrialClass;
use App\Models\TrialClassOffer;
use App\Models\User;
use App\Services\BillingPaymentService;
use App\Services\TrialOfferService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class TrialClassCustomOfferAndFinancialRoutingTest extends TestCase
{
    use RefreshDatabase;

    protected User $staffUser;
    protected AcademicYear $academicYear;
    protected GradeLevel $gradeLevel;
    protected SchoolClass $schoolClass;
    protected CashAccount $bankMandiri;
    protected CashAccount $bankBsi;
    protected IncomeCategory $catGedung;
    protected IncomeCategory $catSpp;
    protected FeeTariff $tariffGedung;
    protected TrialClass $trialClass;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Setup Permissions & Roles
        Permission::findOrCreate('admissions.manage');
        Permission::findOrCreate('fees.manage');
        Permission::findOrCreate('payments.record');

        $adminRole = Role::findOrCreate('admin');
        $adminRole->givePermissionTo(['admissions.manage', 'fees.manage', 'payments.record']);

        $this->staffUser = User::factory()->create();
        $this->staffUser->assignRole($adminRole);

        // 2. Setup Academic Year & Grade Level
        $this->academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $this->gradeLevel = GradeLevel::create([
            'name' => 'Kelas 10',
            'level_number' => 10,
        ]);

        $this->schoolClass = SchoolClass::create([
            'name' => '10-A Reguler',
            'grade_level_id' => $this->gradeLevel->id,
            'academic_year_id' => $this->academicYear->id,
            'capacity' => 30,
        ]);

        // 3. Setup Rekening Kas & Bank Terpisah
        $this->bankMandiri = CashAccount::create([
            'name' => 'Bank Mandiri Pembangunan Yayasan',
            'type' => 'bank',
            'bank_name' => 'Mandiri',
            'account_number' => '137000123456',
            'account_holder' => 'Yayasan Pendidikan',
            'initial_balance' => 50000000,
            'current_balance' => 50000000,
            'is_active' => true,
        ]);

        $this->bankBsi = CashAccount::create([
            'name' => 'Bank BSI Operasional & SPP',
            'type' => 'bank',
            'bank_name' => 'BSI',
            'account_number' => '7182930495',
            'account_holder' => 'SMK Maju Jaya',
            'initial_balance' => 20000000,
            'current_balance' => 20000000,
            'is_active' => true,
        ]);

        // 4. Setup Pos Kategori Pemasukan
        $this->catGedung = IncomeCategory::create([
            'code' => 'INC-GDG',
            'name' => 'Uang Pangkal & Gedung Fasilitas',
            'type' => 'unit_usaha',
            'default_cash_account_id' => $this->bankMandiri->id,
            'is_active' => true,
        ]);

        $this->catSpp = IncomeCategory::create([
            'code' => 'INC-SPP',
            'name' => 'Pemasukan SPP Siswa',
            'type' => 'spp_siswa',
            'default_cash_account_id' => $this->bankBsi->id,
            'is_active' => true,
        ]);

        // 5. Setup Pos Tarif
        $this->tariffGedung = FeeTariff::create([
            'academic_year_id' => $this->academicYear->id,
            'name' => 'Uang Gedung Gelombang 1',
            'code' => 'TRF-GDG-G1',
            'fee_type' => 'uang_gedung',
            'billing_cycle' => 'sekali_bayar',
            'amount' => 7500000,
            'learning_type' => 'reguler',
            'cash_account_id' => $this->bankMandiri->id,
            'income_category_id' => $this->catGedung->id,
            'is_active' => true,
        ]);

        // 6. Setup Trial Class Lead
        $this->trialClass = TrialClass::create([
            'registration_number' => 'TC-202611-0001',
            'academic_year_id' => $this->academicYear->id,
            'target_grade_level_id' => $this->gradeLevel->id,
            'student_name' => 'Bima Perkasa',
            'gender' => 'L',
            'birth_date' => '2010-05-12',
            'learning_type' => 'reguler',
            'parent_name' => 'Hartanto',
            'parent_phone' => '081234567890',
            'parent_email' => 'hartanto@example.com',
            'status' => 'diobservasi',
            'recommendation' => 'recommended',
            'observation_score' => 90,
            'teacher_notes' => 'Siswa sangat aktif dan antusias selama simulasi KBM.',
        ]);
    }

    public function test_can_generate_trial_class_offer_with_custom_fee_items_and_financial_routing(): void
    {
        $customItems = [
            [
                'id' => 'item_1',
                'name' => 'Uang Pangkal Gelombang 1',
                'type' => 'entrance_fee',
                'amount' => 8000000,
                'discount' => 500000,
                'final_amount' => 7500000,
                'billing_type' => 'sekali_bayar',
                'installment_eligible' => true,
                'income_category_id' => $this->catGedung->id,
                'cash_account_id' => $this->bankMandiri->id,
                'notes' => 'Termasuk fasilitas lab komputer',
            ],
            [
                'id' => 'item_2',
                'name' => 'SPP Bulan Pertama',
                'type' => 'spp_bulanan',
                'amount' => 600000,
                'discount' => 0,
                'final_amount' => 600000,
                'billing_type' => 'bulanan',
                'installment_eligible' => false,
                'income_category_id' => $this->catSpp->id,
                'cash_account_id' => $this->bankBsi->id,
                'notes' => 'SPP perdana Juli 2026',
            ],
            [
                'id' => 'item_3',
                'name' => 'Seragam Batik & Olahraga',
                'type' => 'general',
                'amount' => 900000,
                'discount' => 0,
                'final_amount' => 900000,
                'billing_type' => 'sekali_bayar',
                'installment_eligible' => false,
                'income_category_id' => null,
                'cash_account_id' => $this->bankBsi->id,
                'notes' => '3 stel seragam',
            ],
        ];

        $response = $this->actingAs($this->staffUser)->post(route('trial-classes.offer', $this->trialClass->id), [
            'valid_until' => '2026-11-30',
            'custom_fee_items' => $customItems,
            'notes' => 'Penawaran biaya pendidikan khusus jalur trial',
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('trial_class_offers', [
            'trial_class_id' => $this->trialClass->id,
            'standard_entrance_fee' => 8000000,
            'standard_monthly_spp' => 600000,
            'standard_uniform_book_fee' => 900000,
            'discount_amount' => 500000,
        ]);

        $offer = TrialClassOffer::where('trial_class_id', $this->trialClass->id)->firstOrFail();
        $this->assertNotEmpty($offer->custom_fee_items);
        $this->assertCount(3, $offer->custom_fee_items);

        // Verifikasi item pertama terarah ke Mandiri & Gedung
        $item1 = $offer->custom_fee_items[0];
        $this->assertEquals('Uang Pangkal Gelombang 1', $item1['name']);
        $this->assertEquals($this->catGedung->id, $item1['income_category_id']);
        $this->assertEquals($this->bankMandiri->id, $item1['cash_account_id']);

        // Verifikasi item kedua terarah ke BSI & SPP
        $item2 = $offer->custom_fee_items[1];
        $this->assertEquals('SPP Bulan Pertama', $item2['name']);
        $this->assertEquals($this->catSpp->id, $item2['income_category_id']);
        $this->assertEquals($this->bankBsi->id, $item2['cash_account_id']);
    }

    public function test_can_negotiate_custom_items_and_generate_installments(): void
    {
        $offerService = app(TrialOfferService::class);

        $customItems = [
            [
                'id' => 'item_1',
                'name' => 'Uang Pangkal Gelombang 1',
                'type' => 'entrance_fee',
                'amount' => 6000000,
                'discount' => 0,
                'final_amount' => 6000000,
                'installment_eligible' => true,
                'income_category_id' => $this->catGedung->id,
                'cash_account_id' => $this->bankMandiri->id,
            ],
            [
                'id' => 'item_2',
                'name' => 'SPP Bulan Pertama',
                'type' => 'spp_bulanan',
                'amount' => 500000,
                'discount' => 0,
                'final_amount' => 500000,
                'installment_eligible' => false,
                'income_category_id' => $this->catSpp->id,
                'cash_account_id' => $this->bankBsi->id,
            ],
        ];

        $offer = $offerService->generateOffer($this->trialClass, [
            'valid_until' => '2026-11-30',
            'custom_fee_items' => $customItems,
        ], $this->staffUser->id);

        // Update negosiasi: minta diskon 600rb pada uang pangkal dan dicicil 3x
        $customItems[0]['discount'] = 600000;
        $customItems[0]['final_amount'] = 5400000;

        $response = $this->actingAs($this->staffUser)->put(route('trial-classes.offers.negotiate', $offer->id), [
            'payment_scheme' => 'cicilan_3x',
            'installment_count' => 3,
            'custom_fee_items' => $customItems,
            'negotiation_status' => 'deal_disetujui',
            'notes' => 'Disepakati uang pangkal bersih 5.4jt dicicil 3x @ 1.8jt',
        ]);

        $response->assertRedirect();

        $freshOffer = $offer->fresh();
        $this->assertEquals('cicilan_3x', $freshOffer->payment_scheme);
        $this->assertEquals(3, $freshOffer->installment_count);
        $this->assertCount(3, $freshOffer->installment_details);

        // Masing-masing cicilan bernilai 1.800.000 (5.400.000 / 3)
        $this->assertEquals(1800000, $freshOffer->installment_details[0]['amount']);
        $this->assertEquals(1800000, $freshOffer->installment_details[1]['amount']);
        $this->assertEquals(1800000, $freshOffer->installment_details[2]['amount']);
    }

    public function test_convert_deal_routes_invoices_and_payments_to_respective_accounts(): void
    {
        $offerService = app(TrialOfferService::class);
        $billingService = app(BillingPaymentService::class);

        // Siapkan penawaran dengan 2 pos berbeda: Uang Gedung ke Mandiri, SPP ke BSI
        $customItems = [
            [
                'id' => 'item_1',
                'fee_tariff_id' => $this->tariffGedung->id,
                'name' => 'Uang Gedung Fasilitas',
                'type' => 'entrance_fee',
                'amount' => 5000000,
                'discount' => 0,
                'final_amount' => 5000000,
                'installment_eligible' => false, // Bayar lunas tunai
                'income_category_id' => $this->catGedung->id,
                'cash_account_id' => $this->bankMandiri->id,
            ],
            [
                'id' => 'item_2',
                'name' => 'SPP Bulan Perdana',
                'type' => 'spp_bulanan',
                'amount' => 500000,
                'discount' => 0,
                'final_amount' => 500000,
                'installment_eligible' => false,
                'income_category_id' => $this->catSpp->id,
                'cash_account_id' => $this->bankBsi->id,
            ],
        ];

        $offer = $offerService->generateOffer($this->trialClass, [
            'valid_until' => '2026-11-30',
            'custom_fee_items' => $customItems,
        ], $this->staffUser->id);

        Storage::fake('public');
        $contractFile = UploadedFile::fake()->create('surat_kontrak_bima.pdf', 250, 'application/pdf');

        // 1. Eksekusi Konversi Deal ke Siswa Aktif
        $response = $this->actingAs($this->staffUser)->post(route('trial-classes.offers.convert-deal', $offer->id), [
            'class_id' => $this->schoolClass->id,
            'nis' => '20269901',
            'nisn' => '0098765432',
            'contract_file' => $contractFile,
        ]);

        $response->assertRedirect();

        $freshOffer = $offer->fresh();
        $this->assertEquals('deal_disetujui', $freshOffer->negotiation_status);
        $this->assertNotNull($freshOffer->converted_student_id);
        $this->assertNotNull($freshOffer->contract_file_path);
        $this->assertNotNull($freshOffer->contract_signed_at);
        Storage::disk('public')->assertExists($freshOffer->contract_file_path);

        // 2. Verifikasi 2 Invoice Terbit dengan Rekening Kas & Kategori Masing-masing
        $invoices = StudentInvoice::where('student_id', $freshOffer->converted_student_id)->get();
        $this->assertCount(2, $invoices);

        $invGedung = $invoices->firstWhere('title', 'Uang Gedung Fasilitas');
        $this->assertNotNull($invGedung);
        $this->assertEquals(5000000, $invGedung->total_amount);
        $this->assertEquals($this->bankMandiri->id, $invGedung->cash_account_id);
        $this->assertEquals($this->catGedung->id, $invGedung->income_category_id);

        $invSpp = $invoices->firstWhere('title', 'SPP Bulan Perdana');
        $this->assertNotNull($invSpp);
        $this->assertEquals(500000, $invSpp->total_amount);
        $this->assertEquals($this->bankBsi->id, $invSpp->cash_account_id);
        $this->assertEquals($this->catSpp->id, $invSpp->income_category_id);

        // 3. Catat Pembayaran Invoice Uang Gedung -> Harusnya masuk ke Bank Mandiri
        $initialMandiriBalance = $this->bankMandiri->fresh()->current_balance;
        $initialBsiBalance = $this->bankBsi->fresh()->current_balance;

        $billingService->recordPayment($invGedung, [
            'payment_date' => now()->toDateString(),
            'amount' => 5000000,
            'payment_method' => 'transfer_bank',
        ], $this->staffUser->id);

        // Verifikasi saldo Bank Mandiri bertambah 5jt, Bank BSI tetap
        $this->assertEquals($initialMandiriBalance + 5000000, $this->bankMandiri->fresh()->current_balance);
        $this->assertEquals($initialBsiBalance, $this->bankBsi->fresh()->current_balance);

        // 4. Catat Pembayaran Invoice SPP -> Harusnya masuk ke Bank BSI
        $billingService->recordPayment($invSpp, [
            'payment_date' => now()->toDateString(),
            'amount' => 500000,
            'payment_method' => 'transfer_bank',
        ], $this->staffUser->id);

        // Verifikasi saldo Bank BSI bertambah 500rb
        $this->assertEquals($initialBsiBalance + 500000, $this->bankBsi->fresh()->current_balance);
    }

    public function test_convert_deal_requires_contract_file_upload(): void
    {
        $offerService = app(TrialOfferService::class);

        $customItems = [
            [
                'id' => 'item_1',
                'fee_tariff_id' => $this->tariffGedung->id,
                'name' => 'Uang Gedung Fasilitas',
                'type' => 'entrance_fee',
                'amount' => 5000000,
                'discount' => 0,
                'final_amount' => 5000000,
                'installment_eligible' => false,
                'income_category_id' => $this->catGedung->id,
                'cash_account_id' => $this->bankMandiri->id,
            ],
        ];

        $offer = $offerService->generateOffer($this->trialClass, [
            'valid_until' => '2026-11-30',
            'custom_fee_items' => $customItems,
        ], $this->staffUser->id);

        // Percobaan konversi deal tanpa upload berkas kontrak harus gagal validasi
        $response = $this->actingAs($this->staffUser)->post(route('trial-classes.offers.convert-deal', $offer->id), [
            'class_id' => $this->schoolClass->id,
            'nis' => '20269901',
            'nisn' => '0098765432',
        ]);

        $response->assertSessionHasErrors(['contract_file']);
        $this->assertEquals('dikirim', $offer->fresh()->negotiation_status);
        $this->assertNull($offer->fresh()->converted_student_id);
    }

    public function test_convert_deal_with_optional_payment_checklist_marks_invoices_paid_and_routes_to_cash_account(): void
    {
        Storage::fake('public');

        $offerService = app(TrialOfferService::class);

        $customItems = [
            [
                'id' => 'item_gedung',
                'fee_tariff_id' => $this->tariffGedung->id,
                'name' => 'Uang Gedung Fasilitas',
                'type' => 'entrance_fee',
                'amount' => 5000000,
                'discount' => 0,
                'final_amount' => 5000000,
                'installment_eligible' => false,
                'income_category_id' => $this->catGedung->id,
                'cash_account_id' => $this->bankMandiri->id,
            ],
            [
                'id' => 'item_spp',
                'name' => 'SPP Bulan Perdana',
                'type' => 'spp_bulanan',
                'amount' => 500000,
                'discount' => 0,
                'final_amount' => 500000,
                'installment_eligible' => false,
                'income_category_id' => $this->catSpp->id,
                'cash_account_id' => $this->bankBsi->id,
            ],
        ];

        $offer = $offerService->generateOffer($this->trialClass, [
            'valid_until' => '2026-11-30',
            'custom_fee_items' => $customItems,
        ], $this->staffUser->id);

        $initialMandiriBalance = $this->bankMandiri->fresh()->current_balance;
        $initialBsiBalance = $this->bankBsi->fresh()->current_balance;

        $contractFile = UploadedFile::fake()->create('surat_kontrak.pdf', 200, 'application/pdf');
        $receiptFile1 = UploadedFile::fake()->image('bukti_transfer_spp_1.jpg', 600, 400);
        $receiptFile2 = UploadedFile::fake()->create('bukti_transfer_spp_2.pdf', 300, 'application/pdf');

        // Konversi Deal dengan checklist hanya untuk SPP (item_spp) yang lunas di awal dan multi-file bukti transfer
        $response = $this->actingAs($this->staffUser)->post(route('trial-classes.offers.convert-deal', $offer->id), [
            'class_id' => $this->schoolClass->id,
            'nis' => '20269902',
            'contract_file' => $contractFile,
            'paid_items' => ['item_spp'],
            'payment_method' => 'transfer_bank',
            'payment_receipt_files' => [$receiptFile1, $receiptFile2],
            'payment_notes' => 'Transfer via BSI Mobile a.n Hartanto',
        ]);

        $response->assertRedirect();

        $freshOffer = $offer->fresh();
        $this->assertEquals('deal_disetujui', $freshOffer->negotiation_status);
        $this->assertNotNull($freshOffer->converted_student_id);
        $this->assertNotNull($freshOffer->contract_file_path);
        $this->assertNotNull($freshOffer->payment_receipt_path);
        $this->assertIsArray($freshOffer->payment_receipt_paths);
        $this->assertCount(2, $freshOffer->payment_receipt_paths);
        $this->assertCount(2, $freshOffer->payment_receipt_urls);

        Storage::disk('public')->assertExists($freshOffer->contract_file_path);
        Storage::disk('public')->assertExists($freshOffer->payment_receipt_paths[0]);
        Storage::disk('public')->assertExists($freshOffer->payment_receipt_paths[1]);

        $invoices = StudentInvoice::where('student_id', $freshOffer->converted_student_id)->get();
        $this->assertCount(2, $invoices);

        // 1. SPP dicentang -> harus berstatus 'lunas' dan dana masuk ke Bank BSI
        $invSpp = $invoices->firstWhere('title', 'SPP Bulan Perdana');
        $this->assertNotNull($invSpp);
        $this->assertEquals('lunas', $invSpp->status);
        $this->assertEquals(500000, $invSpp->paid_amount);
        $this->assertEquals(0, $invSpp->remaining_amount);
        $this->assertEquals($initialBsiBalance + 500000, $this->bankBsi->fresh()->current_balance);

        // 2. Uang Gedung tidak dicentang -> tetap 'belum_bayar' dan kas Mandiri tetap
        $invGedung = $invoices->firstWhere('title', 'Uang Gedung Fasilitas');
        $this->assertNotNull($invGedung);
        $this->assertEquals('belum_bayar', $invGedung->status);
        $this->assertEquals(0, $invGedung->paid_amount);
        $this->assertEquals(5000000, $invGedung->remaining_amount);
        $this->assertEquals($initialMandiriBalance, $this->bankMandiri->fresh()->current_balance);
    }

    public function test_convert_deal_without_checklist_keeps_all_invoices_unpaid(): void
    {
        Storage::fake('public');

        $offerService = app(TrialOfferService::class);

        $customItems = [
            [
                'id' => 'item_gedung',
                'fee_tariff_id' => $this->tariffGedung->id,
                'name' => 'Uang Gedung Fasilitas',
                'type' => 'entrance_fee',
                'amount' => 5000000,
                'discount' => 0,
                'final_amount' => 5000000,
                'installment_eligible' => false,
                'income_category_id' => $this->catGedung->id,
                'cash_account_id' => $this->bankMandiri->id,
            ],
        ];

        $offer = $offerService->generateOffer($this->trialClass, [
            'valid_until' => '2026-11-30',
            'custom_fee_items' => $customItems,
        ], $this->staffUser->id);

        $initialMandiriBalance = $this->bankMandiri->fresh()->current_balance;
        $contractFile = UploadedFile::fake()->create('surat_kontrak.pdf', 200, 'application/pdf');

        // Konversi Deal tanpa checklist kelengkapan pembayaran (opsional)
        $response = $this->actingAs($this->staffUser)->post(route('trial-classes.offers.convert-deal', $offer->id), [
            'class_id' => $this->schoolClass->id,
            'nis' => '20269903',
            'contract_file' => $contractFile,
            'paid_items' => [],
        ]);

        $response->assertRedirect();

        $freshOffer = $offer->fresh();
        $this->assertEquals('deal_disetujui', $freshOffer->negotiation_status);
        $this->assertNotNull($freshOffer->converted_student_id);

        $invGedung = StudentInvoice::where('student_id', $freshOffer->converted_student_id)->first();
        $this->assertNotNull($invGedung);
        $this->assertEquals('belum_bayar', $invGedung->status);
        $this->assertEquals(0, $invGedung->paid_amount);
        $this->assertEquals(5000000, $invGedung->remaining_amount);
        $this->assertEquals($initialMandiriBalance, $this->bankMandiri->fresh()->current_balance);
    }

    public function test_negotiation_with_down_payment_deducts_dp_before_splitting_installments(): void
    {
        $offerService = app(TrialOfferService::class);

        $customItems = [
            [
                'id' => 'item_entrance',
                'name' => 'Uang Pangkal Siswa Baru',
                'type' => 'entrance_fee',
                'amount' => 10000000,
                'discount' => 0,
                'final_amount' => 10000000,
                'installment_eligible' => true,
                'income_category_id' => $this->catGedung->id,
                'cash_account_id' => $this->bankMandiri->id,
            ],
        ];

        $offer = $offerService->generateOffer($this->trialClass, [
            'valid_until' => '2026-11-30',
            'custom_fee_items' => $customItems,
        ], $this->staffUser->id);

        // Skema cicilan 3x dengan DP 2.500.000
        // Sisa yang dicicil: 10.000.000 - 2.500.000 = 7.500.000
        // Per cicilan: 7.500.000 / 3 = 2.500.000
        $response = $this->actingAs($this->staffUser)->put(route('trial-classes.offers.negotiate', $offer->id), [
            'payment_scheme' => 'cicilan_3x',
            'installment_count' => 3,
            'down_payment' => 2500000,
            'custom_fee_items' => $customItems,
            'negotiation_status' => 'deal_disetujui',
            'notes' => 'Uang pangkal 10jt dengan DP 2.5jt dan sisa 7.5jt dicicil 3x @ 2.5jt',
        ]);

        $response->assertRedirect();

        $freshOffer = $offer->fresh();
        $this->assertEquals('cicilan_3x', $freshOffer->payment_scheme);
        $this->assertEquals(3, $freshOffer->installment_count);
        $this->assertEquals(2500000.0, (float) $freshOffer->down_payment);

        // Terdapat 4 termin total: 1 DP + 3 cicilan
        $this->assertCount(4, $freshOffer->installment_details);

        // Termin 1: DP
        $this->assertTrue($freshOffer->installment_details[0]['is_dp']);
        $this->assertEquals(2500000, $freshOffer->installment_details[0]['amount']);
        $this->assertStringContainsString('Uang Muka', $freshOffer->installment_details[0]['name']);

        // Termin 2, 3, 4: Cicilan 1, 2, 3 masing-masing 2.500.000
        $this->assertFalse($freshOffer->installment_details[1]['is_dp']);
        $this->assertEquals(2500000, $freshOffer->installment_details[1]['amount']);
        $this->assertEquals(2500000, $freshOffer->installment_details[2]['amount']);
        $this->assertEquals(2500000, $freshOffer->installment_details[3]['amount']);

        // Total seluruh termin (DP + cicilan) harus tepat 10.000.000
        $totalInstallmentAmount = array_sum(array_column($freshOffer->installment_details, 'amount'));
        $this->assertEquals(10000000, $totalInstallmentAmount);
    }
}
