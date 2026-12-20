<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\SchoolPresetService;
use App\Services\TemplateService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use ZipArchive;

class SchoolPresetAndPublicCmsTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected SchoolPresetService $presetService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->adminUser = User::factory()->create(['name' => 'Super Administrator']);
        $this->adminUser->assignRole('Superadmin');

        $this->presetService = app(SchoolPresetService::class);
    }

    public function test_can_apply_school_presets_and_get_correct_terminology(): void
    {
        $this->presetService->applyPreset('homeschooling');
        $terms = $this->presetService->getTerminology();
        $this->assertEquals('Fasilitator / Mentor', $terms['teacher']);
        $this->assertEquals('Learner / Anak', $terms['student']);

        $this->presetService->applyPreset('pkbm');
        $terms = $this->presetService->getTerminology();
        $this->assertEquals('Tutor', $terms['teacher']);
        $this->assertEquals('Warga Belajar', $terms['student']);

        $this->presetService->applyPreset('pesantren');
        $terms = $this->presetService->getTerminology();
        $this->assertEquals('Ustadz / Ustadzah', $terms['teacher']);
        $this->assertEquals('Santri', $terms['student']);
    }

    public function test_can_customize_individual_terminology(): void
    {
        $this->presetService->applyPreset('reguler_formal');

        $this->presetService->updateCustomTerminology([
            'teacher' => 'Coach Akademik',
            'student' => 'Talenta Muda',
        ]);

        $terms = $this->presetService->getTerminology();
        $this->assertEquals('Coach Akademik', $terms['teacher']);
        $this->assertEquals('Talenta Muda', $terms['student']);
    }

    public function test_public_landing_page_renders_with_cms_content_and_system_settings(): void
    {
        $this->presetService->updateCmsContent([
            'cms_headline' => 'Sekolah Inovasi Masa Depan',
            'cms_vision' => 'Menjadi pusat keunggulan karakter bangsa.',
        ]);

        $response = $this->get('/');
        $response->assertOk();
    }

    public function test_admin_can_update_preset_and_cms_settings_via_http(): void
    {
        $presetRes = $this->actingAs($this->adminUser)->put(route('settings.preset.update'), [
            'school_preset' => 'pesantren',
        ]);
        $presetRes->assertRedirect();

        $terms = $this->presetService->getTerminology();
        $this->assertEquals('Santri', $terms['student']);

        $cmsRes = $this->actingAs($this->adminUser)->put(route('settings.cms.update'), [
            'cms_headline' => 'Pesantren Modern Digital Nusantara',
            'cms_vision' => 'Mencetak santri berakhlak mulia dan melek teknologi.',
        ]);
        $cmsRes->assertRedirect();

        $this->assertDatabaseHas('settings', [
            'key' => 'cms_headline',
            'value' => 'Pesantren Modern Digital Nusantara',
        ]);
    }

    public function test_artisan_school_install_command(): void
    {
        $exitCode = Artisan::call('school:install', [
            '--name' => 'Pesantren Al-Hikmah Digital',
            '--preset' => 'pesantren',
            '--admin-name' => 'Kyai Ahmad Fauzi',
            '--admin-email' => 'admin@alhikmah.sch.id',
            '--admin-password' => 'Rahasia123!',
            '--force' => true,
        ]);

        $this->assertEquals(0, $exitCode);

        $this->assertDatabaseHas('users', [
            'email' => 'admin@alhikmah.sch.id',
            'name' => 'Kyai Ahmad Fauzi',
        ]);

        $this->assertDatabaseHas('settings', [
            'key' => 'school_name',
            'value' => 'Pesantren Al-Hikmah Digital',
        ]);

        $terms = $this->presetService->getTerminology();
        $this->assertEquals('Santri', $terms['student']);
    }

    public function test_artisan_school_update_command(): void
    {
        $exitCode = Artisan::call('school:update', [
            '--force' => true,
        ]);

        $this->assertEquals(0, $exitCode);
    }

    public function test_admin_can_upload_and_remove_school_logo(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('school_logo.png', 200, 200);

        $response = $this->actingAs($this->adminUser)->put(route('settings.update'), [
            'school_name' => 'SMA Teladan Mandiri',
            'school_logo' => $file,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $settingService = app(\App\Services\SettingService::class);
        $settingService->clearCache();
        $savedLogo = $settingService->get('school_logo');

        $this->assertNotNull($savedLogo);
        Storage::disk('public')->assertExists($savedLogo);

        $removeResponse = $this->actingAs($this->adminUser)->put(route('settings.update'), [
            'school_name' => 'SMA Teladan Mandiri',
            'remove_logo' => true,
        ]);

        $removeResponse->assertRedirect();
        $settingService->clearCache();
        $this->assertNull($settingService->get('school_logo'));
        Storage::disk('public')->assertMissing($savedLogo);
    }

    public function test_admin_can_update_favicon_app_title_and_header_settings(): void
    {
        Storage::fake('public');

        $favicon = UploadedFile::fake()->image('favicon.png', 64, 64);

        $response = $this->actingAs($this->adminUser)->put(route('settings.update'), [
            'school_name' => 'SMA Teladan Mandiri',
            'school_favicon' => $favicon,
            'app_title' => 'HS-Apps Portal',
            'app_header_title' => 'Habibie School',
            'app_header_subtitle' => 'Sistem Akademik Terpadu',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $settingService = app(\App\Services\SettingService::class);
        $settingService->clearCache();

        $savedFavicon = $settingService->get('school_favicon');
        $this->assertNotNull($savedFavicon);
        Storage::disk('public')->assertExists($savedFavicon);
        $this->assertEquals('HS-Apps Portal', $settingService->get('app_title'));
        $this->assertEquals('Habibie School', $settingService->get('app_header_title'));
        $this->assertEquals('Sistem Akademik Terpadu', $settingService->get('app_header_subtitle'));
        $this->assertEquals('/storage/' . $savedFavicon, $settingService->get('school_favicon_url'));

        // Pastikan blade awal juga merender app_title & favicon
        $dashboardResponse = $this->actingAs($this->adminUser)->get(route('dashboard'));
        $dashboardResponse->assertOk();
        $dashboardResponse->assertSee('HS-Apps Portal');
        $dashboardResponse->assertSee('/storage/' . $savedFavicon);

        // Hapus favicon
        $removeResponse = $this->actingAs($this->adminUser)->put(route('settings.update'), [
            'school_name' => 'SMA Teladan Mandiri',
            'remove_favicon' => true,
        ]);

        $removeResponse->assertRedirect();
        $settingService->clearCache();
        $this->assertNull($settingService->get('school_favicon'));
        Storage::disk('public')->assertMissing($savedFavicon);
    }

    protected function createTemplateZipFile(string $filename, array $files): UploadedFile
    {
        $tempPath = sys_get_temp_dir() . DIRECTORY_SEPARATOR . uniqid('tpl_') . '_' . $filename;
        $zip = new ZipArchive();
        $zip->open($tempPath, ZipArchive::CREATE | ZipArchive::OVERWRITE);
        foreach ($files as $name => $content) {
            $zip->addFromString($name, $content);
        }
        $zip->close();

        return new UploadedFile($tempPath, $filename, 'application/zip', null, true);
    }

    public function test_default_builtin_template_is_modern_and_cannot_be_deleted(): void
    {
        Storage::fake('public');
        $service = app(TemplateService::class);
        $active = $service->getActiveTemplate();

        $this->assertEquals('modern', $active['slug']);
        $this->assertTrue($active['is_builtin']);
        $this->assertEquals('sidebar-left', $active['layout_shell']);

        $res = $this->actingAs($this->adminUser)->delete(route('settings.templates.destroy', 'modern'));
        $res->assertSessionHas('error');
    }

    public function test_can_upload_and_activate_valid_custom_template_zip_with_layout_and_portal_html(): void
    {
        Storage::fake('public');

        $manifest = json_encode([
            'slug' => 'custom-bento',
            'name' => 'Custom Bento School',
            'version' => '1.1.0',
            'author' => 'School Dev',
            'description' => 'Template kustom bento grid',
            'layout_shell' => 'custom-html-shell',
            'portal_layout' => 'custom-html-slots',
        ]);

        $zipFile = $this->createTemplateZipFile('custom-bento.zip', [
            'template.json' => $manifest,
            'theme.css' => '.theme-custom { background: #eef2ff; }',
            'layout.html' => '<div class="custom-shell"><header>[slot:brand-logo][slot:main-nav][slot:user-menu]</header><main>[slot:page-content]</main></div>',
            'portal.html' => '<div class="p-4"><h1>Halo {{school_name}}</h1>[slot:quick-modules]<script>console.log(1)</script></div>',
        ]);

        $res = $this->actingAs($this->adminUser)->post(route('settings.templates.upload'), [
            'template_zip' => $zipFile,
        ]);

        $res->assertRedirect();
        $res->assertSessionHas('success');

        Storage::disk('public')->assertExists('templates/custom-bento/template.json');
        Storage::disk('public')->assertExists('templates/custom-bento/theme.css');
        Storage::disk('public')->assertExists('templates/custom-bento/layout.html');
        Storage::disk('public')->assertExists('templates/custom-bento/portal.html');

        $actRes = $this->actingAs($this->adminUser)->put(route('settings.templates.activate', 'custom-bento'));
        $actRes->assertRedirect();

        $dashRes = $this->actingAs($this->adminUser)->get(route('dashboard'));
        $dashRes->assertOk();
        $dashRes->assertInertia(fn ($page) => $page
            ->where('activeTemplate.slug', 'custom-bento')
            ->where('activeTemplate.layout_shell', 'custom-html-shell')
            ->where('activeTemplate.portal_layout', 'custom-html-slots')
        );

        $active = app(TemplateService::class)->getActiveTemplate();
        $this->assertStringNotContainsString('<script>', $active['portal_html'] ?? '');
        $this->assertStringContainsString('[slot:page-content]', $active['layout_html'] ?? '');
    }

    public function test_rejects_zip_with_forbidden_php_file_or_missing_manifest(): void
    {
        Storage::fake('public');

        $badZip = $this->createTemplateZipFile('invalid_ext.zip', [
            'template.json' => json_encode(['slug' => 'invalid-theme', 'name' => 'Invalid', 'layout_shell' => 'sidebar-left', 'portal_layout' => 'modern-app-launcher']),
            'theme.css' => 'body {}',
            'forbidden.php' => '<?php // forbidden php extension test',
        ]);

        $res = $this->actingAs($this->adminUser)->post(route('settings.templates.upload'), [
            'template_zip' => $badZip,
        ]);

        $res->assertSessionHas('error');
        Storage::disk('public')->assertMissing('templates/invalid-theme/template.json');
    }

    public function test_can_install_fm27_addon_and_deleting_active_addon_falls_back_to_modern(): void
    {
        Storage::fake('public');

        $res = $this->actingAs($this->adminUser)->post(route('settings.templates.install-fm27'));
        $res->assertRedirect();
        Storage::disk('public')->assertExists('templates/fm27/template.json');
        Storage::disk('public')->assertExists('templates/fm27/theme.css');

        $this->actingAs($this->adminUser)->put(route('settings.templates.activate', 'fm27'));
        $this->assertEquals('fm27', app(TemplateService::class)->getActiveTemplate()['slug']);

        $delRes = $this->actingAs($this->adminUser)->delete(route('settings.templates.destroy', 'fm27'));
        $delRes->assertRedirect();
        $this->assertEquals('modern', app(TemplateService::class)->getActiveTemplate()['slug']);
    }
}
