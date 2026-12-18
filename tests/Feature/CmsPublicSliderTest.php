<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CmsPublicSliderTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected User $regularUser;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('settings.manage');

        $adminRole = Role::findOrCreate('admin');
        $adminRole->givePermissionTo('settings.manage');

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole($adminRole);

        $this->regularUser = User::factory()->create();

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
    }

    public function test_unauthorized_user_cannot_access_cms_sliders(): void
    {
        $response = $this->actingAs($this->regularUser)->get(route('cms.sliders.index'));
        $response->assertStatus(403);
    }

    public function test_admin_can_view_cms_sliders_page(): void
    {
        $response = $this->actingAs($this->adminUser)->get(route('cms.sliders.index'));
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Cms/Sliders')
            ->has('cmsData')
            ->has('cmsData.sliders')
            ->has('cmsData.footer_cards')
            ->has('cmsData.footer_info')
        );
    }

    public function test_admin_can_update_sliders_and_footer_cards(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('custom_slider.jpg', 1200, 800);

        $payload = [
            'sliders' => [
                [
                    'id' => 'slide_1',
                    'tag' => 'Inovasi Digital',
                    'title' => 'Sekolah Berbasis Coding & AI',
                    'description' => 'Mempersiapkan siswa menguasai logika pemrograman sejak dini.',
                    'image' => 'https://images.unsplash.com/example-1.jpg',
                    'image_file' => $file,
                    'is_active' => true,
                ],
                [
                    'id' => 'slide_2',
                    'tag' => 'Karakter Mulia',
                    'title' => 'Pembiasaan Adab & Akhlak',
                    'description' => 'Membentuk pribadi santun dan berintegritas tinggi.',
                    'image' => 'https://images.unsplash.com/example-2.jpg',
                    'is_active' => true,
                ],
                [
                    'id' => 'slide_3',
                    'tag' => 'Klub Robotik',
                    'title' => 'Laboratorium Robotik Modern',
                    'description' => 'Fasilitas IoT dan robotika terlengkap tingkat nasional.',
                    'image' => 'https://images.unsplash.com/example-3.jpg',
                    'is_active' => false,
                ],
            ],
            'footer_cards' => [
                [
                    'title' => 'Trial Khusus',
                    'subtitle' => 'Eksplorasi Coding 1 Hari',
                    'color' => 'indigo',
                ],
                [
                    'title' => 'Beasiswa Prestasi',
                    'subtitle' => 'Potongan Uang Masuk 50%',
                    'color' => 'emerald',
                ],
                [
                    'title' => 'Konsultasi Belajar',
                    'subtitle' => 'Bersama Tim Psikolog Anak',
                    'color' => 'amber',
                ],
            ],
            'footer_info' => [
                'badge_text' => 'Pendaftaran Gelombang 1 Dibuka',
                'help_title' => 'Ada Pertanyaan Seputar Trial?',
                'help_subtitle' => 'Tim kurikulum kami siap menjelaskan detail kegiatan.',
                'copyright_text' => '© 2026 Sekolah Masa Depan. Hak Cipta Dilindungi.',
            ],
        ];

        $response = $this->actingAs($this->adminUser)->post(route('cms.sliders.update'), $payload);
        $response->assertRedirect();
        $response->assertSessionHas('success');

        // Pastikan file gambar tersimpan di public disk
        Storage::disk('public')->assertExists('cms_sliders/' . $file->hashName());

        // Verifikasi bahwa data baru tercermin di halaman pendaftaran Trial Class
        $trialResponse = $this->get(route('public.trial-class.index'));
        $trialResponse->assertStatus(200);
        $trialResponse->assertInertia(fn (Assert $page) => $page
            ->component('Public/TrialClassRegister')
            ->where('cmsData.sliders.0.title', 'Sekolah Berbasis Coding & AI')
            ->where('cmsData.footer_cards.0.title', 'Trial Khusus')
            ->where('cmsData.footer_info.badge_text', 'Pendaftaran Gelombang 1 Dibuka')
        );

        // Verifikasi bahwa data baru tercermin di halaman Linktree
        $linktreeResponse = $this->get(route('public.links'));
        $linktreeResponse->assertStatus(200);
        $linktreeResponse->assertInertia(fn (Assert $page) => $page
            ->component('Public/Linktree')
            ->where('cmsData.sliders.0.title', 'Sekolah Berbasis Coding & AI')
            ->where('cmsData.footer_cards.1.title', 'Beasiswa Prestasi')
        );
    }
}

