<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\Setting;
use App\Models\TrialClass;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicTrialClassPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_trial_class_page_renders_with_required_props(): void
    {
        AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        GradeLevel::create([
            'name' => 'Kelas 1 SD',
            'level_number' => 1,
        ]);

        Setting::create([
            'group' => 'school',
            'key' => 'school_name',
            'value' => 'Sekolah Alam Perintis',
            'type' => 'string',
        ]);

        $response = $this->get(route('public.trial-class.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/TrialClassRegister')
            ->has('academicYears', 1)
            ->has('gradeLevels', 1)
            ->has('school')
            ->where('school.school_name', 'Sekolah Alam Perintis')
        );
    }

    public function test_can_register_trial_class_from_public_page(): void
    {
        $ay = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $grade = GradeLevel::create(['name' => 'TK A', 'level_number' => 1]);

        $payload = [
            'academic_year_id' => $ay->id,
            'student_name' => 'Budi Pratama',
            'gender' => 'L',
            'target_grade_level_id' => $grade->id,
            'parent_name' => 'Ayah Budi',
            'parent_phone' => '081234567890',
            'learning_type' => 'reguler',
            'referral_source' => 'Instagram',
        ];

        $response = $this->post(route('public.trial-class.store'), $payload);

        $trial = TrialClass::where('student_name', 'Budi Pratama')->first();
        $this->assertNotNull($trial);

        $response->assertRedirect(route('public.trial-class.success', $trial->registration_number));

        $successResponse = $this->get(route('public.trial-class.success', $trial->registration_number));
        $successResponse->assertStatus(200);
        $successResponse->assertInertia(fn (Assert $page) => $page
            ->component('Public/TrialClassSuccess')
            ->has('trialClass')
            ->where('trialClass.student_name', 'Budi Pratama')
        );
    }

    public function test_can_view_public_offer_page(): void
    {
        $ay = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);
        $grade = GradeLevel::create(['name' => 'TK A', 'level_number' => 1]);

        $trial = TrialClass::create([
            'registration_number' => 'TRL/202611/9999',
            'academic_year_id' => $ay->id,
            'student_name' => 'Siswa Trial',
            'gender' => 'L',
            'target_grade_level_id' => $grade->id,
            'parent_name' => 'Bunda',
            'parent_phone' => '081299998888',
            'status' => 'penawaran',
        ]);

        $offer = \App\Models\TrialClassOffer::create([
            'trial_class_id' => $trial->id,
            'offer_number' => 'SPB/202611/8888',
            'issue_date' => now()->toDateString(),
            'valid_until' => now()->addDays(14)->toDateString(),
            'standard_entrance_fee' => 5000000,
            'standard_monthly_spp' => 500000,
            'standard_uniform_book_fee' => 1000000,
            'negotiated_entrance_fee' => 5000000,
            'negotiated_monthly_spp' => 500000,
            'payment_scheme' => 'lunas_tunai',
            'negotiation_status' => 'draft',
        ]);

        $response = $this->get(route('public.trial-offer.show', $offer->offer_number));
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/TrialOfferDocument')
            ->has('offer')
            ->where('offer.offer_number', 'SPB/202611/8888')
        );
    }

    public function test_welcome_route_redirects_to_home(): void
    {
        $response = $this->get(route('welcome'));
        $response->assertRedirect(route('home'));
    }
}
