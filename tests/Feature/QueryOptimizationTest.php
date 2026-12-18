<?php

namespace Tests\Feature;

use App\Models\AdmissionApplication;
use App\Models\AdmissionBatch;
use App\Models\CashAccount;
use App\Models\CashTransaction;
use App\Models\CounselingRecord;
use App\Models\Student;
use App\Models\User;
use App\Services\AdmissionService;
use App\Services\CashTransactionService;
use App\Services\CounselingService;
use App\Services\StudentService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class QueryOptimizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_student_service_get_stats_executes_single_aggregated_query(): void
    {
        Student::create([
            'name' => 'Budi Santoso',
            'gender' => 'L',
            'nis' => '1001',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);
        Student::create([
            'name' => 'Siti Rahma',
            'gender' => 'P',
            'nis' => '1002',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);
        Student::create([
            'name' => 'Calon Siswa Baru',
            'gender' => 'L',
            'nis' => '1003',
            'learning_type' => 'reguler',
            'status' => 'calon_siswa',
        ]);

        /** @var StudentService $service */
        $service = app(StudentService::class);

        $queries = [];
        DB::listen(function ($query) use (&$queries) {
            $queries[] = $query->sql;
        });

        $stats = $service->getStats();

        // Harus tepat 1 kueri agregasi
        $this->assertCount(1, $queries, 'getStats() harus mengeksekusi tepat 1 query agregasi.');
        $this->assertEquals(3, $stats['total']);
        $this->assertEquals(2, $stats['aktif']);
        $this->assertEquals(1, $stats['reguler']);
        $this->assertEquals(1, $stats['homeschooling']);
        $this->assertEquals(1, $stats['calon_siswa']);
        $this->assertEquals(0, $stats['lulus']);
    }

    public function test_admission_service_get_stats_executes_single_aggregated_query(): void
    {
        $batch = AdmissionBatch::create([
            'batch_code' => 'BATCH-01',
            'name' => 'Gelombang 1',
            'start_date' => now()->subDay()->toDateString(),
            'end_date' => now()->addMonth()->toDateString(),
            'is_active' => true,
        ]);

        AdmissionApplication::create([
            'admission_batch_id' => $batch->id,
            'registration_number' => 'PPDB-2026-0001',
            'name' => 'Ahmad Dani',
            'gender' => 'L',
            'birth_date' => '2010-01-01',
            'status' => 'submitted',
        ]);
        AdmissionApplication::create([
            'admission_batch_id' => $batch->id,
            'registration_number' => 'PPDB-2026-0002',
            'name' => 'Citra Lestari',
            'gender' => 'P',
            'birth_date' => '2010-02-02',
            'status' => 'accepted',
        ]);

        /** @var AdmissionService $service */
        $service = app(AdmissionService::class);

        $queries = [];
        DB::listen(function ($query) use (&$queries) {
            $queries[] = $query->sql;
        });

        $stats = $service->getStats();

        // Harus tepat 1 kueri agregasi
        $this->assertCount(1, $queries, 'AdmissionService::getStats() harus mengeksekusi tepat 1 query agregasi.');
        $this->assertEquals(2, $stats['total_applications']);
        $this->assertEquals(1, $stats['pending_review']);
        $this->assertEquals(1, $stats['accepted']);
        $this->assertEquals(0, $stats['rejected']);
    }

    public function test_counseling_service_get_dashboard_stats_is_efficient(): void
    {
        $user = User::factory()->create();
        $student = Student::create([
            'name' => 'Siswa Disiplin',
            'gender' => 'L',
            'nis' => '1010',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        CounselingRecord::create([
            'student_id' => $student->id,
            'reported_by' => $user->id,
            'type' => 'pelanggaran',
            'title' => 'Terlambat Upacara',
            'category' => 'Kedisiplinan',
            'incident_date' => now()->toDateString(),
            'points' => 5,
            'status' => 'terbuka',
        ]);

        /** @var CounselingService $service */
        $service = app(CounselingService::class);

        $queries = [];
        DB::listen(function ($query) use (&$queries) {
            $queries[] = $query->sql;
        });

        $stats = $service->getDashboardStats();

        // Harus maksimal 2 kueri (1 agregat stats + 1 top student) alih-alih 5+ kueri
        $this->assertLessThanOrEqual(2, count($queries), 'getDashboardStats() harus hemat query.');
        $this->assertEquals(1, $stats['total_violations']);
        $this->assertEquals(0, $stats['total_achievements']);
        $this->assertEquals(1, $stats['active_cases']);
    }

    public function test_cash_transaction_service_get_stats_aggregates_income_and_expense_together(): void
    {
        $account = CashAccount::create([
            'name' => 'Rekening Kas Utama',
            'account_number' => '1234567890',
            'type' => 'bank',
            'current_balance' => 5000000,
            'is_active' => true,
        ]);

        CashTransaction::create([
            'transaction_number' => 'BKM-202611-0001',
            'cash_account_id' => $account->id,
            'type' => 'in',
            'transaction_date' => now()->toDateString(),
            'amount' => 1000000,
            'payment_method' => 'transfer',
            'description' => 'Donasi Masuk',
        ]);

        CashTransaction::create([
            'transaction_number' => 'BKK-202611-0001',
            'cash_account_id' => $account->id,
            'type' => 'out',
            'transaction_date' => now()->toDateString(),
            'amount' => 200000,
            'payment_method' => 'cash',
            'description' => 'Beli ATK',
        ]);

        /** @var CashTransactionService $service */
        $service = app(CashTransactionService::class);

        $queries = [];
        DB::listen(function ($query) use (&$queries) {
            $queries[] = $query->sql;
        });

        $stats = $service->getStats();

        // Kueri: 1 ke cash_accounts, 1 agregasi cash_transactions (total 2 kueri, bukan 3 kueri)
        $this->assertCount(2, $queries, 'getStats() harus menyatukan sum pemasukan dan pengeluaran dalam 1 query.');
        $this->assertEquals(1000000, $stats['income_this_month']);
        $this->assertEquals(200000, $stats['expense_this_month']);
        $this->assertEquals(800000, $stats['net_cash_flow_this_month']);
    }

    public function test_learning_material_service_get_stats_executes_single_aggregated_query(): void
    {
        $user = User::factory()->create();
        $subject = \App\Models\Subject::create([
            'name' => 'Fisika',
            'code' => 'FSK-01',
            'is_active' => true,
        ]);

        \App\Models\LearningMaterial::create([
            'subject_id' => $subject->id,
            'uploaded_by' => $user->id,
            'title' => 'Modul 1 Fisika',
            'type' => 'dokumen',
            'file_path' => 'materials/sample.pdf',
            'is_published' => true,
        ]);
        \App\Models\LearningMaterial::create([
            'subject_id' => $subject->id,
            'uploaded_by' => $user->id,
            'title' => 'Video Eksperimen Kimia',
            'type' => 'video',
            'video_url' => 'https://youtube.com/watch?v=sample',
            'is_published' => true,
        ]);

        /** @var \App\Services\LearningMaterialService $service */
        $service = app(\App\Services\LearningMaterialService::class);

        $queries = [];
        DB::listen(function ($query) use (&$queries) {
            $queries[] = $query->sql;
        });

        $stats = $service->getStats();

        $this->assertCount(1, $queries, 'LearningMaterialService::getStats() harus 1 kueri agregasi.');
        $this->assertEquals(2, $stats['total']);
        $this->assertEquals(1, $stats['dokumen']);
        $this->assertEquals(1, $stats['video']);
        $this->assertEquals(0, $stats['artikel']);
    }

    public function test_user_service_get_stats_consolidates_roles_count(): void
    {
        $superadmin = User::factory()->create();
        $superadmin->assignRole('Superadmin');

        $guru = User::factory()->create();
        $guru->assignRole('Guru');

        /** @var \App\Services\UserService $service */
        $service = app(\App\Services\UserService::class);

        $queries = [];
        DB::listen(function ($query) use (&$queries) {
            $queries[] = $query->sql;
        });

        $stats = $service->getStats();

        // 2 query: 1 count users + 1 aggregated join roles (bukan 7 query terpisah)
        $this->assertCount(2, $queries, 'UserService::getStats() harus 2 kueri efisien.');
        $this->assertEquals(2, $stats['total_users']);
        $this->assertEquals(1, $stats['total_admin']);
        $this->assertEquals(1, $stats['total_guru_staff']);
        $this->assertEquals(0, $stats['total_siswa']);
    }
}
