<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CashAccount;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\IncomeCategory;
use App\Models\SchoolClass;
use App\Models\TrialClass;
use App\Models\TrialClassOffer;
use App\Models\User;
use App\Services\TrialOfferService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class TrialClassPaymentVerificationTest extends TestCase
{
    use RefreshDatabase;

    protected User $staffUser;
    protected AcademicYear $academicYear;
    protected GradeLevel $gradeLevel;
    protected SchoolClass $schoolClass;
    protected CashAccount $cashAccount;
    protected IncomeCategory $incomeCategory;
    protected FeeTariff $feeTariff;
    protected TrialClass $trialClass;
    protected TrialClassOffer $offer;

    protected function setUp(): void
    {
        parent::setUp();

        // Permissions
        Permission::findOrCreate('admissions.view');
        Permission::findOrCreate('admissions.manage');
        Permission::findOrCreate('fees.manage');
        Permission::findOrCreate('payments.record');

        $role = Role::findOrCreate('admin');
        $role->givePermissionTo(['admissions.view', 'admissions.manage', 'fees.manage', 'payments.record']);

        $this->staffUser = User::factory()->create();
        $this->staffUser->assignRole($role);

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

        $this->cashAccount = CashAccount::create([
            'name' => 'Bank Mandiri Utama',
            'type' => 'bank',
            'bank_name' => 'Mandiri',
            'account_number' => '1234567890',
            'current_balance' => 10000000,
            'is_active' => true,
        ]);

        $this->incomeCategory = IncomeCategory::create([
            'code' => 'INC-DP',
            'name' => 'Penerimaan Uang Pangkal',
            'type' => 'unit_usaha',
            'default_cash_account_id' => $this->cashAccount->id,
            'is_active' => true,
        ]);

        $this->trialClass = TrialClass::create([
            'registration_number' => 'TC-202611-0099',
            'academic_year_id' => $this->academicYear->id,
            'target_grade_level_id' => $this->gradeLevel->id,
            'student_name' => 'Citra Kirana',
            'gender' => 'P',
            'birth_date' => '2010-08-20',
            'learning_type' => 'reguler',
            'parent_name' => 'Bambang',
            'parent_phone' => '081298765432',
            'status' => 'selesai',
        ]);

        $customItems = [
            [
                'id' => 'item_entrance_1',
                'name' => 'Uang Pangkal Masuk',
                'type' => 'entrance_fee',
                'amount' => 5000000,
                'discount' => 500000,
                'final_amount' => 4500000,
                'billing_type' => 'sekali_bayar',
                'installment_eligible' => true,
                'income_category_id' => $this->incomeCategory->id,
                'cash_account_id' => $this->cashAccount->id,
            ],
            [
                'id' => 'item_spp_1',
                'name' => 'SPP Bulan Pertama',
                'type' => 'spp_bulanan',
                'amount' => 500000,
                'discount' => 0,
                'final_amount' => 500000,
                'billing_type' => 'bulanan',
                'installment_eligible' => false,
                'income_category_id' => $this->incomeCategory->id,
                'cash_account_id' => $this->cashAccount->id,
            ],
            [
                'id' => 'item_uniform_1',
                'name' => 'Paket Seragam & Buku',
                'type' => 'general',
                'amount' => 1000000,
                'discount' => 0,
                'final_amount' => 1000000,
                'billing_type' => 'sekali_bayar',
                'installment_eligible' => false,
                'income_category_id' => $this->incomeCategory->id,
                'cash_account_id' => $this->cashAccount->id,
            ],
        ];

        $offerService = app(TrialOfferService::class);
        $this->offer = $offerService->generateOffer($this->trialClass, [
            'custom_fee_items' => $customItems,
            'issue_date' => '2026-11-01',
            'valid_until' => '2026-11-15',
        ], $this->staffUser->id);
    }

    public function test_can_transition_to_payment_verification_and_record_partial_payments(): void
    {
        Storage::fake('public');

        $receipt1 = UploadedFile::fake()->create('slip_transfer_dp.pdf', 500, 'application/pdf');

        // Verifikasi pembayaran hanya untuk Uang Pangkal (sebagian lunas)
        $response = $this->actingAs($this->staffUser)->post(
            route('trial-classes.offers.verify-payment', $this->offer->id),
            [
                'paid_items' => ['item_entrance_1'],
                'payment_method' => 'transfer_bank',
                'payment_receipt_files' => [$receipt1],
                'payment_notes' => 'Transfer DP via Mandiri an Bambang',
            ]
        );

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->offer->refresh();
        $this->assertEquals('verifikasi_pembayaran', $this->offer->negotiation_status);
        $this->assertEquals('sebagian_lunas', $this->offer->payment_verification_status);
        $this->assertContains('item_entrance_1', $this->offer->verified_paid_items);
        $this->assertNotNull($this->offer->payment_receipt_path);
        $this->assertCount(1, $this->offer->payment_receipt_paths);

        // Pastikan file tersimpan di storage disk public
        Storage::disk('public')->assertExists($this->offer->payment_receipt_path);
    }

    public function test_can_verify_all_payments_as_full_lunas(): void
    {
        Storage::fake('public');

        $receipt1 = UploadedFile::fake()->create('struk_lunas_1.jpg', 300, 'image/jpeg');
        $receipt2 = UploadedFile::fake()->create('struk_lunas_2.png', 400, 'image/png');

        // Verifikasi seluruh item lunas
        $response = $this->actingAs($this->staffUser)->post(
            route('trial-classes.offers.verify-payment', $this->offer->id),
            [
                'paid_items' => ['item_entrance_1', 'item_spp_1', 'item_uniform_1'],
                'payment_method' => 'transfer_bank',
                'payment_receipt_files' => [$receipt1, $receipt2],
                'payment_notes' => 'Pembayaran lunas seluruh komponen biaya masuk.',
            ]
        );

        $response->assertRedirect();

        $this->offer->refresh();
        $this->assertEquals('lunas', $this->offer->payment_verification_status);
        $this->assertCount(3, $this->offer->verified_paid_items);
        $this->assertCount(2, $this->offer->payment_receipt_paths);
    }

    public function test_step_4_deal_with_contract_file_advances_to_payment_verification_and_requires_all_paid_to_convert_student(): void
    {
        Storage::fake('public');

        $contractPdf = UploadedFile::fake()->create('surat_penawaran_disetujui.pdf', 800, 'application/pdf');

        // 1. Di Step 4: Konfirmasi Deal dengan unggah surat penawaran bertandatangan orang tua
        $response = $this->actingAs($this->staffUser)->post(
            route('trial-classes.offers.agree-deal', $this->offer->id),
            [
                'contract_file' => $contractPdf,
                'notes' => 'Orang tua menyetujui total biaya deal dan menandatangani surat penawaran.',
            ]
        );

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->offer->refresh();
        $this->assertEquals('deal_disetujui', $this->offer->negotiation_status);
        $this->assertNotNull($this->offer->contract_file_path);
        $this->assertNotNull($this->offer->contract_signed_at);
        $this->assertNotNull($this->offer->deal_date);
        Storage::disk('public')->assertExists($this->offer->contract_file_path);

        // 2. Calon siswa otomatis muncul di Step 5: Verifikasi Pembayaran (belum dikonversi ke buku induk)
        $trialIndex = $this->actingAs($this->staffUser)->get(route('trial-classes.index'));
        $trialIndex->assertOk();
        $trialIndex->assertInertia(fn (Assert $page) => $page
            ->component('TrialClass/Index')
            ->has('pipelines.payment_verification', 1)
            ->where('pipelines.payment_verification.0.id', $this->trialClass->id)
            ->has('pipelines.negotiation', 0)
            ->has('pipelines.converted', 0)
        );

        // 3. Di Step 5: Verifikasi pembayaran melunasi seluruh item
        $receipt = UploadedFile::fake()->create('bukti_transfer_lunas.jpg', 400, 'image/jpeg');
        $this->actingAs($this->staffUser)->post(
            route('trial-classes.offers.verify-payment', $this->offer->id),
            [
                'paid_items' => ['item_entrance_1', 'item_spp_1', 'item_uniform_1'],
                'payment_method' => 'transfer_bank',
                'payment_receipt_files' => [$receipt],
                'payment_notes' => 'Lunas semua item.',
            ]
        );

        $this->offer->refresh();
        $this->assertEquals('lunas', $this->offer->payment_verification_status);

        // 4. Setelah lunas semua, konversi siswa resmi ke rombel kelas (Step 6)
        $convertResponse = $this->actingAs($this->staffUser)->post(
            route('trial-classes.offers.convert-deal', $this->offer->id),
            [
                'class_id' => $this->schoolClass->id,
                'paid_items' => $this->offer->verified_paid_items,
            ]
        );

        $convertResponse->assertRedirect();
        $this->offer->refresh();
        $this->assertNotNull($this->offer->converted_student_id);

        // 5. Terdaftar di Step 6: Deal & Terdaftar
        $trialIndex2 = $this->actingAs($this->staffUser)->get(route('trial-classes.index'));
        $trialIndex2->assertOk();
        $trialIndex2->assertInertia(fn (Assert $page) => $page
            ->component('TrialClass/Index')
            ->has('pipelines.converted', 1)
            ->where('pipelines.converted.0.id', $this->trialClass->id)
            ->has('pipelines.payment_verification', 0)
        );
    }

    public function test_pipeline_funnel_includes_payment_verification_stage(): void
    {
        // Ubah status ke verifikasi pembayaran
        $this->offer->update([
            'negotiation_status' => 'verifikasi_pembayaran',
            'payment_verification_status' => 'sebagian_lunas',
        ]);

        $response = $this->actingAs($this->staffUser)->get(route('trial-classes.index'));
        $response->assertOk();

        $response->assertInertia(fn (Assert $page) => $page
            ->component('TrialClass/Index')
            ->has('pipelines.payment_verification', 1)
            ->where('pipelines.payment_verification.0.id', $this->trialClass->id)
        );
    }

    public function test_candidate_profile_page_renders_payment_verification_step(): void
    {
        Storage::fake('public');

        $this->offer->update([
            'negotiation_status' => 'verifikasi_pembayaran',
            'payment_verification_status' => 'sebagian_lunas',
            'verified_paid_items' => ['item_entrance_1'],
            'payment_receipt_paths' => ['billing/receipts/test_slip.pdf'],
        ]);

        $response = $this->actingAs($this->staffUser)->get(
            route('candidates.show', ['source' => 'trial_class', 'id' => $this->trialClass->id])
        );

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Candidates/Show')
            ->has('steps', 7)
            ->where('steps.4.id', 'step_payment_verification')
            ->where('steps.4.status', 'current')
            ->has('steps.4.payment_data.items', 3)
            ->where('steps.4.payment_data.items.0.is_paid', true)
            ->where('steps.4.payment_data.items.1.is_paid', false)
            ->where('steps.4.payment_data.items.2.is_paid', false)
        );
    }

    public function test_installment_schedule_and_future_installments_not_blocking_admission(): void
    {
        Storage::fake('public');

        // Next month
        $startMonth = now()->addMonth()->format('Y-m');

        // 1. Simpan negosiasi cicilan 3x dengan DP dan tanggal jatuh tempo
        $response = $this->actingAs($this->staffUser)->put(
            route('trial-classes.offers.negotiate', $this->offer->id),
            [
                'payment_scheme' => 'cicilan_3x',
                'installment_count' => 3,
                'down_payment' => 1500000,
                'installment_start_month' => $startMonth,
                'installment_due_day' => 10,
                'negotiation_notes' => 'Disepakati DP 1.5jt dan sisa dicicil 3x tgl 10',
            ]
        );

        $response->assertRedirect();
        $this->offer->refresh();

        $this->assertEquals('cicilan_3x', $this->offer->payment_scheme);
        $this->assertEquals(3, $this->offer->installment_count);
        $this->assertEquals(1500000, $this->offer->down_payment);
        $this->assertEquals($startMonth, $this->offer->installment_start_month);
        $this->assertEquals(10, $this->offer->installment_due_day);

        // Check installment_details
        $details = $this->offer->installment_details;
        $this->assertCount(4, $details);
        $this->assertTrue($details[0]['is_dp']);
        $this->assertEquals(now()->toDateString(), $details[0]['due_date']);
        $this->assertFalse($details[1]['is_dp']);
        $this->assertEquals("{$startMonth}-10", $details[1]['due_date']);

        // Check payable_items
        $payableItems = $this->offer->payable_items;
        // Termin DP: is_future = false, is_required_for_admission = true
        $dpItem = collect($payableItems)->firstWhere('key', 'installment_1');
        $this->assertNotNull($dpItem);
        $this->assertFalse($dpItem['is_future']);
        $this->assertTrue($dpItem['is_required_for_admission']);

        // Termin Cicilan masa mendatang: is_future = true, is_required_for_admission = false
        $term2 = collect($payableItems)->firstWhere('key', 'installment_2');
        $this->assertNotNull($term2);
        $this->assertTrue($term2['is_future']);
        $this->assertFalse($term2['is_required_for_admission']);

        // 2. Belum ada pembayaran: is_admission_payment_cleared = false
        $this->assertFalse($this->offer->is_admission_payment_cleared);

        // 3. Verifikasi pembayaran hanya untuk syarat masuk awal: DP, SPP perdana, Seragam
        $this->actingAs($this->staffUser)->post(
            route('trial-classes.offers.verify-payment', $this->offer->id),
            [
                'paid_items' => ['installment_1', 'item_spp_1', 'item_uniform_1'],
                'payment_method' => 'transfer_bank',
                'payment_notes' => 'DP dan biaya perlengkapan awal sudah ditransfer.',
            ]
        );

        $this->offer->refresh();
        $this->assertEquals('sebagian_lunas', $this->offer->payment_verification_status);
        $this->assertTrue($this->offer->is_admission_payment_cleared);

        // 4. Konversi calon siswa menjadi siswa resmi berhasil
        $contractFile = UploadedFile::fake()->create('kontrak_deal.pdf', 500, 'application/pdf');
        $convertRes = $this->actingAs($this->staffUser)->post(
            route('trial-classes.offers.convert-deal', $this->offer->id),
            [
                'class_id' => $this->schoolClass->id,
                'contract_file' => $contractFile,
                'paid_items' => $this->offer->verified_paid_items,
            ]
        );

        $convertRes->assertRedirect();
        $this->offer->refresh();
        $this->assertNotNull($this->offer->converted_student_id);

        $student = $this->offer->convertedStudent;
        $this->assertNotNull($student);
        $this->assertEquals('aktif', $student->status);
    }
}
