<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\AdmissionApplication;
use App\Models\AdmissionBatch;
use App\Models\TrialClass;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class CandidateStudentsPageTest extends TestCase
{
    use RefreshDatabase;

    protected AdmissionBatch $batch;

    protected function setUp(): void
    {
        parent::setUp();
        Permission::firstOrCreate(['name' => 'admissions.view']);
        Permission::firstOrCreate(['name' => 'admissions.manage']);

        $academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $this->batch = AdmissionBatch::create([
            'academic_year_id' => $academicYear->id,
            'name' => 'Gelombang 1',
            'batch_code' => 'GEL1-2026',
            'start_date' => '2026-01-01',
            'end_date' => '2026-06-30',
            'quota' => 100,
            'registration_fee' => 250000,
            'is_active' => true,
        ]);
    }

    public function test_unauthenticated_user_cannot_access_candidates_page(): void
    {
        $response = $this->get(route('candidates.index'));
        $response->assertRedirect(route('login'));
    }

    public function test_user_without_admissions_permission_cannot_access_candidates_page(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->get(route('candidates.index'));
        $response->assertStatus(403);
    }

    public function test_authorized_user_can_view_candidates_page_with_combined_sources(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('admissions.view');

        // Create sample PPDB application
        AdmissionApplication::create([
            'admission_batch_id' => $this->batch->id,
            'registration_number' => 'REG-PPDB-001',
            'name' => 'Budi Santoso',
            'gender' => 'L',
            'birth_date' => '2015-05-10',
            'father_name' => 'Joko Santoso',
            'father_phone' => '081234567890',
            'status' => 'submitted',
        ]);

        // Create sample Trial Class application
        TrialClass::create([
            'registration_number' => 'TC-2026-001',
            'student_name' => 'Siti Nurhaliza',
            'parent_name' => 'Ahmad',
            'parent_phone' => '089876543210',
            'status' => 'scheduled',
            'target_program' => 'Trial Reguler',
        ]);

        $response = $this->actingAs($admin)->get(route('candidates.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Candidates/Index')
            ->has('candidates.data', 2)
            ->where('stats.total_candidates', 2)
            ->where('stats.total_ppdb', 1)
            ->where('stats.total_trial', 1)
        );
    }

    public function test_filter_by_source_ppdb(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('admissions.view');

        AdmissionApplication::create([
            'admission_batch_id' => $this->batch->id,
            'registration_number' => 'REG-PPDB-001',
            'name' => 'Calon PPDB 1',
            'gender' => 'L',
            'birth_date' => '2015-05-10',
            'father_name' => 'Ayah PPDB',
            'status' => 'submitted',
        ]);
        TrialClass::create([
            'registration_number' => 'TC-2026-001',
            'student_name' => 'Calon Trial 1',
            'parent_name' => 'Ayah Trial',
            'parent_phone' => '081111111111',
            'status' => 'registered',
        ]);

        $response = $this->actingAs($admin)->get(route('candidates.index', ['source' => 'ppdb']));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Candidates/Index')
            ->has('candidates.data', 1)
            ->where('candidates.data.0.source', 'ppdb')
            ->where('candidates.data.0.student_name', 'Calon PPDB 1')
        );
    }

    public function test_filter_by_source_trial_class(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('admissions.view');

        AdmissionApplication::create([
            'admission_batch_id' => $this->batch->id,
            'registration_number' => 'REG-PPDB-001',
            'name' => 'Calon PPDB 1',
            'gender' => 'P',
            'birth_date' => '2015-05-10',
            'status' => 'submitted',
        ]);
        TrialClass::create([
            'registration_number' => 'TC-2026-001',
            'student_name' => 'Calon Trial 1',
            'parent_name' => 'Ibu Trial',
            'parent_phone' => '082222222222',
            'status' => 'registered',
        ]);

        $response = $this->actingAs($admin)->get(route('candidates.index', ['source' => 'trial_class']));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Candidates/Index')
            ->has('candidates.data', 1)
            ->where('candidates.data.0.source', 'trial_class')
            ->where('candidates.data.0.student_name', 'Calon Trial 1')
        );
    }

    public function test_search_candidates(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('admissions.view');

        AdmissionApplication::create([
            'admission_batch_id' => $this->batch->id,
            'registration_number' => 'REG-PPDB-001',
            'name' => 'Ahmad Dhani',
            'gender' => 'L',
            'birth_date' => '2015-05-10',
            'father_name' => 'Ayah Dhani',
            'status' => 'submitted',
        ]);
        TrialClass::create([
            'registration_number' => 'TC-2026-001',
            'student_name' => 'Dewi Lestari',
            'parent_name' => 'Ayah Dewi',
            'parent_phone' => '083333333333',
            'status' => 'registered',
        ]);

        $response = $this->actingAs($admin)->get(route('candidates.index', ['search' => 'Lestari']));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Candidates/Index')
            ->has('candidates.data', 1)
            ->where('candidates.data.0.student_name', 'Dewi Lestari')
        );
    }

    public function test_authorized_user_can_view_candidate_show_page_for_trial_class(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('admissions.view');

        $trial = TrialClass::create([
            'registration_number' => 'TC-2026-999',
            'student_name' => 'Farhan Qolbi',
            'gender' => 'L',
            'birth_date' => '2018-04-12',
            'parent_name' => 'Fauzi Qolbi',
            'parent_phone' => '081299998888',
            'parent_email' => 'fauzi@example.com',
            'child_interests_notes' => 'Suka menggambar dan matematika',
            'status' => 'pendaftaran',
        ]);

        $response = $this->actingAs($admin)->get(route('candidates.show', [
            'source' => 'trial_class',
            'id' => $trial->id,
        ]));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Candidates/Show')
            ->where('profile.student_name', 'Farhan Qolbi')
            ->where('profile.source', 'trial_class')
            ->has('steps', 7)
            ->where('steps.0.status', 'completed')
        );
    }

    public function test_authorized_user_can_view_candidate_show_page_for_ppdb(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('admissions.view');

        $ppdb = AdmissionApplication::create([
            'admission_batch_id' => $this->batch->id,
            'registration_number' => 'REG-PPDB-777',
            'name' => 'Annisa Rahma',
            'gender' => 'P',
            'birth_date' => '2016-08-20',
            'father_name' => 'Rahmat Hidayat',
            'father_phone' => '081377776666',
            'status' => 'submitted',
            'documents' => [
                'akta_kelahiran' => 'documents/akta_annisa.pdf',
                'kartu_keluarga' => 'documents/kk_annisa.pdf',
            ],
        ]);

        $response = $this->actingAs($admin)->get(route('candidates.show', [
            'source' => 'ppdb',
            'id' => $ppdb->id,
        ]));

        $response->assertStatus(200);
            $response->assertInertia(fn ($page) => $page
            ->component('Candidates/Show')
            ->where('profile.student_name', 'Annisa Rahma')
            ->where('profile.source', 'ppdb')
            ->has('steps', 6)
            ->has('documents', 2)
        );
    }

    public function test_candidates_status_labels_and_colors_are_accurately_resolved(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('admissions.view');

        // 1. PPDB Diterima
        AdmissionApplication::create([
            'admission_batch_id' => $this->batch->id,
            'registration_number' => 'REG-PPDB-ACC',
            'name' => 'Calon Lulus',
            'gender' => 'L',
            'birth_date' => '2015-05-10',
            'status' => 'accepted',
        ]);

        // 2. Trial Selesai Observasi
        $trialObs = TrialClass::create([
            'registration_number' => 'TC-OBS',
            'student_name' => 'Calon Observasi',
            'parent_name' => 'Ortu',
            'parent_phone' => '0812345678',
            'status' => 'selesai',
        ]);

        // 3. Trial Negosiasi
        $trialNeg = TrialClass::create([
            'registration_number' => 'TC-NEG',
            'student_name' => 'Calon Negosiasi',
            'parent_name' => 'Ortu',
            'parent_phone' => '0812345679',
            'status' => 'selesai',
        ]);
        \App\Models\TrialClassOffer::create([
            'trial_class_id' => $trialNeg->id,
            'offer_number' => 'OFFER-NEG',
            'issue_date' => now()->toDateString(),
            'valid_until' => now()->addDays(14)->toDateString(),
            'standard_entrance_fee' => 5000000,
            'negotiated_entrance_fee' => 4500000,
            'standard_monthly_spp' => 500000,
            'negotiated_monthly_spp' => 500000,
            'standard_uniform_book_fee' => 1000000,
            'negotiation_status' => 'dalam_negosiasi',
            'payment_scheme' => 'lunas',
        ]);

        // 4. Trial Deal / Converted
        $trialConverted = TrialClass::create([
            'registration_number' => 'TC-CONV',
            'student_name' => 'Calon Resmi Siswa',
            'parent_name' => 'Ortu',
            'parent_phone' => '0812345680',
            'status' => 'deal',
        ]);
        \App\Models\TrialClassOffer::create([
            'trial_class_id' => $trialConverted->id,
            'offer_number' => 'OFFER-CONV',
            'issue_date' => now()->toDateString(),
            'valid_until' => now()->addDays(14)->toDateString(),
            'standard_entrance_fee' => 5000000,
            'negotiated_entrance_fee' => 4500000,
            'standard_monthly_spp' => 500000,
            'negotiated_monthly_spp' => 500000,
            'standard_uniform_book_fee' => 1000000,
            'negotiation_status' => 'deal_disetujui',
            'payment_scheme' => 'lunas',
        ]);

        $response = $this->actingAs($admin)->get(route('candidates.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Candidates/Index')
            ->where('stats.converted', 1)
            ->where('stats.in_process', 3)
            ->has('candidates.data', 4)
        );

        $items = collect($response->original->getData()['page']['props']['candidates']['data']);

        $ppdbItem = $items->firstWhere('student_name', 'Calon Lulus');
        $this->assertEquals('accepted', $ppdbItem['status']);
        $this->assertEquals('Lulus Seleksi (Diterima)', $ppdbItem['status_label']);

        $trialObsItem = $items->firstWhere('student_name', 'Calon Observasi');
        $this->assertEquals('completed', $trialObsItem['status']);
        $this->assertEquals('Selesai Observasi', $trialObsItem['status_label']);

        $trialNegItem = $items->firstWhere('student_name', 'Calon Negosiasi');
        $this->assertEquals('negotiation', $trialNegItem['status']);
        $this->assertEquals('Negosiasi Penawaran', $trialNegItem['status_label']);

        $trialConvItem = $items->firstWhere('student_name', 'Calon Resmi Siswa');
        $this->assertEquals('converted', $trialConvItem['status']);
        $this->assertEquals('Siswa Resmi (Diterima)', $trialConvItem['status_label']);
    }

    public function test_candidates_can_be_filtered_by_status(): void
    {
        $admin = User::factory()->create();
        $admin->givePermissionTo('admissions.view');

        AdmissionApplication::create([
            'admission_batch_id' => $this->batch->id,
            'registration_number' => 'REG-1',
            'name' => 'Calon Lulus',
            'gender' => 'L',
            'birth_date' => '2015-05-10',
            'status' => 'accepted',
        ]);

        $trialConverted = TrialClass::create([
            'registration_number' => 'TC-1',
            'student_name' => 'Calon Resmi',
            'parent_name' => 'Ortu',
            'parent_phone' => '0812345680',
            'status' => 'deal',
        ]);

        $response = $this->actingAs($admin)->get(route('candidates.index', ['status' => 'converted']));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('candidates.data', 1)
            ->where('candidates.data.0.student_name', 'Calon Resmi')
        );
    }
}
