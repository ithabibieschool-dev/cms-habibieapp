# CMS Template Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun sistem manajemen template desain bergaya CMS di mana `modern` menjadi satu-satunya template bawaan inti yang ringan, sedangkan `fm27` dan template klien masa depan dikelola sebagai paket template tambahan (`.zip`) yang dapat di-upload, diunduh, diaktifkan, dan dihapus tanpa membebani komponen inti (*zero bloat*).

**Architecture:** `TemplateService` mengelola siklus hidup template: menggabungkan 1 template bawaan (`modern`) dengan paket template tambahan yang tersimpan di `storage/app/public/templates/{slug}/` (`template.json`, `theme.css`, dan opsional `portal.html`). `HandleInertiaRequests` hanya membagikan manifest milik 1 template yang sedang aktif (`activeTemplate`), sementara frontend (`AuthenticatedLayout` & `Dashboard`) memuat CSS via `<link>` dinamis dan komponen layout via `React.lazy` hanya ketika template tambahan tersebut aktif.

**Tech Stack:** Laravel 12 (`ZipArchive`, `Storage`, `SettingService`), Inertia.js v2, React 18 (`React.lazy`, `Suspense`), TypeScript, Tailwind CSS.

**Spec:** `.docs/specs/2026-11-18-cms-template-engine-design.md`

## Global Constraints

- Aplikasi hanya memiliki **1 template bawaan (default)** yaitu **Modern SaaS (`modern`)** (`is_builtin: true`, `is_deletable: false`).
- Template **FM27 Tactical Widescreen (`fm27`)** serta template kustom lainnya diperlakukan sebagai **Template Tambahan (*Add-on Template Package*)** (`is_builtin: false`, `is_deletable: true`) di `storage/app/public/templates/{slug}/`.
- Hapus tombol *switch* ala Dark/Light mode di topbar (`AuthenticatedLayout.tsx` dan `Fm27Layout.tsx`); seluruh pergantian dan pengelolaan template dilakukan melalui tab **"🎨 Template Desain (CMS)"** di halaman Pengaturan Sekolah.
- Hanya aset CSS dan chunk layout dari **1 template yang sedang aktif** yang dimuat di browser.
- Arsip `.zip` yang mengandung file berbahaya (`.php`, `.phar`, `.phtml`, `.exe`, `.sh`, `.bat`, `.cmd`, `.js`) atau *path traversal* (`..`) wajib ditolak sebelum diekstrak.

## Review Focus

- Upload file `.zip` yang berisi file `.php` atau *path traversal* `../evil.php` harus ditolak dengan validasi error dan tidak boleh mengekstrak file apa pun ke disk.
- Upload file `.zip` tanpa `template.json` atau tanpa `theme.css` harus ditolak dengan pesan error yang jelas.
- Menghapus template tambahan yang sedang berstatus aktif (`active_template === $slug`) harus otomatis mengembalikan `active_template` dan `ui_theme` ke `'modern'`.
- Upaya menghapus template bawaan `'modern'` melalui endpoint `DELETE /settings/templates/modern` harus ditolak (HTTP 422/403) dan `modern` tetap aktif.
- Jika direktori template tambahan di disk terhapus manual saat template tersebut masih tercatat aktif di database, `TemplateService::getActiveTemplate()` harus otomatis *fallback* ke `'modern'` tanpa error 500.

---

### Task 1: Backend `TemplateService`, `TemplateController`, Rute, & Pengujian (`CmsTemplateEngineTest`)

**Files:**
- Create: `app/Services/TemplateService.php`
- Create: `app/Http/Controllers/TemplateController.php`
- Modify: `app/Services/SettingService.php`
- Modify: `app/Http/Middleware/HandleInertiaRequests.php`
- Modify: `app/Http/Controllers/SettingController.php`
- Modify: `routes/web.php`
- Create: `tests/Feature/CmsTemplateEngineTest.php`

**Interfaces:**
- Produces:
  - `TemplateService::getBuiltInTemplate(): array`
  - `TemplateService::getInstalledTemplates(): array`
  - `TemplateService::getActiveTemplate(): array` (includes `layout_html` and `portal_html` when present in the active add-on template directory)
  - `TemplateService::installFromZip(\Illuminate\Http\UploadedFile $zipFile): array` (extracts and sanitizes `template.json`, `theme.css`, optional `layout.html`, optional `portal.html`, and optional preview images)
  - `TemplateService::installFm27Addon(): array`
  - `TemplateService::activateTemplate(string $slug): array`
  - `TemplateService::deleteTemplate(string $slug): void`
  - `TemplateService::createTemplateZipStream(string $slug): string` (returns temporary zip file path for download, including a `'starter-kit'` slug that generates a ready-to-edit custom template `.zip` with `template.json`, `theme.css`, `layout.html`, and `portal.html`)
  - Shared Inertia prop `activeTemplate` on all pages, plus `installedTemplates` prop on `Settings/Index`.
  - Routes:
    - `POST /settings/templates/upload` (`settings.templates.upload`)
    - `POST /settings/templates/install-fm27` (`settings.templates.install-fm27`)
    - `PUT /settings/templates/{slug}/activate` (`settings.templates.activate`)
    - `DELETE /settings/templates/{slug}` (`settings.templates.destroy`)
    - `GET /settings/templates/{slug}/download` (`settings.templates.download`)

- [ ] **Step 1: Write the failing test in `tests/Feature/CmsTemplateEngineTest.php`**

```php
<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\TemplateService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use ZipArchive;

class CmsTemplateEngineTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
        $this->admin = User::factory()->create();
        $this->admin->assignRole('Superadmin');
        Storage::fake('public');
    }

    protected function createZipFile(string $filename, array $files): UploadedFile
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
        $service = app(TemplateService::class);
        $active = $service->getActiveTemplate();

        $this->assertEquals('modern', $active['slug']);
        $this->assertTrue($active['is_builtin']);
        $this->assertEquals('sidebar-left', $active['layout_shell']);

        $res = $this->actingAs($this->admin)->delete(route('settings.templates.destroy', 'modern'));
        $res->assertSessionHas('error');
    }

    public function test_can_upload_and_activate_valid_custom_template_zip(): void
    {
        $manifest = json_encode([
            'slug' => 'custom-bento',
            'name' => 'Custom Bento School',
            'version' => '1.1.0',
            'author' => 'School Dev',
            'description' => 'Template kustom bento grid',
            'layout_shell' => 'dual-topbar-widescreen',
            'portal_layout' => 'custom-html-slots',
        ]);

        $zipFile = $this->createZipFile('custom-bento.zip', [
            'template.json' => $manifest,
            'theme.css' => '.theme-custom { background: #eef2ff; }',
            'portal.html' => '<div class="p-4"><h1>Halo {{school_name}}</h1>[slot:quick-modules]<script>alert(1)</script></div>',
        ]);

        $res = $this->actingAs($this->admin)->post(route('settings.templates.upload'), [
            'template_zip' => $zipFile,
        ]);

        $res->assertRedirect();
        $res->assertSessionHas('success');

        Storage::disk('public')->assertExists('templates/custom-bento/template.json');
        Storage::disk('public')->assertExists('templates/custom-bento/theme.css');

        // Activate uploaded template
        $actRes = $this->actingAs($this->admin)->put(route('settings.templates.activate', 'custom-bento'));
        $actRes->assertRedirect();

        $dashRes = $this->actingAs($this->admin)->get(route('dashboard'));
        $dashRes->assertOk();
        $dashRes->assertInertia(fn ($page) => $page
            ->where('activeTemplate.slug', 'custom-bento')
            ->where('activeTemplate.layout_shell', 'dual-topbar-widescreen')
            ->where('activeTemplate.portal_layout', 'custom-html-slots')
        );

        $active = app(TemplateService::class)->getActiveTemplate();
        $this->assertStringNotContainsString('<script>', $active['portal_html'] ?? '');
    }

    public function test_rejects_zip_with_forbidden_php_file_or_missing_manifest(): void
    {
        $badZip = $this->createZipFile('malicious.zip', [
            'template.json' => json_encode(['slug' => 'evil', 'name' => 'Evil', 'layout_shell' => 'sidebar-left', 'portal_layout' => 'modern-app-launcher']),
            'theme.css' => 'body {}',
            'shell.php' => '<?php system($_GET["cmd"]); ?>',
        ]);

        $res = $this->actingAs($this->admin)->post(route('settings.templates.upload'), [
            'template_zip' => $badZip,
        ]);

        $res->assertSessionHas('error');
        Storage::disk('public')->assertMissing('templates/evil/template.json');
    }

    public function test_can_install_fm27_addon_and_deleting_active_addon_falls_back_to_modern(): void
    {
        $res = $this->actingAs($this->admin)->post(route('settings.templates.install-fm27'));
        $res->assertRedirect();
        Storage::disk('public')->assertExists('templates/fm27/template.json');
        Storage::disk('public')->assertExists('templates/fm27/theme.css');

        $this->actingAs($this->admin)->put(route('settings.templates.activate', 'fm27'));
        $this->assertEquals('fm27', app(TemplateService::class)->getActiveTemplate()['slug']);

        // Delete active fm27 addon -> must auto-fallback to modern
        $delRes = $this->actingAs($this->admin)->delete(route('settings.templates.destroy', 'fm27'));
        $delRes->assertRedirect();
        $this->assertEquals('modern', app(TemplateService::class)->getActiveTemplate()['slug']);
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `php artisan test --filter=CmsTemplateEngineTest`
Expected: FAIL with `Class "App\Services\TemplateService" not found`

- [ ] **Step 3: Implement `TemplateService`, `TemplateController`, and wire `SettingService`, `HandleInertiaRequests`, `SettingController`, and `routes/web.php`**

- Create `app/Services/TemplateService.php` implementing:
  - Built-in template `'modern'` (`layout_shell: 'sidebar-left'`, `portal_layout: 'modern-app-launcher'`, `is_builtin: true`, `is_deletable: false`, `css_url: null`).
  - Scanning `Storage::disk('public')->directories('templates')` for installed add-on templates.
  - `installFromZip(UploadedFile $zipFile)` with strict security check (reject `.php`, `.phar`, `.phtml`, `.exe`, `.sh`, `.bat`, `.cmd`, `.js`, and `..` paths; require `template.json` + `theme.css`; sanitize `portal.html` removing `<script>`, `<iframe>`, `<object>`, and `on*=` attributes).
  - `installFm27Addon()` that writes the complete `fm27` add-on package (`template.json` + `theme.css` containing all FM27 styles) into `Storage::disk('public')->put('templates/fm27/...')`.
  - `createTemplateZipStream(string $slug)` that packages an installed add-on template (or generates the `fm27` add-on `.zip` if requested) into a downloadable `.zip` file.
  - `activateTemplate(string $slug)` and `deleteTemplate(string $slug)` with automatic fallback to `'modern'`.
- Create `app/Http/Controllers/TemplateController.php` with `upload`, `installFm27`, `activate`, `destroy`, and `download` methods.
- Register the 5 routes under `permission:settings.manage` in `routes/web.php`.
- Update `HandleInertiaRequests.php` to share `'activeTemplate' => fn () => app(\App\Services\TemplateService::class)->getActiveTemplate()`.
- Update `SettingController::index` to pass `'installedTemplates' => app(\App\Services\TemplateService::class)->getInstalledTemplates()`.

- [ ] **Step 4: Run test to verify it passes**

Run: `php artisan test --filter="CmsTemplateEngineTest|SchoolPresetAndPublicCmsTest"`
Expected: PASS (all assertions pass)

---

### Task 2: Zero-Bloat Frontend Dynamic Template Loader, CSS Isolation & Custom HTML Shell + Portal Slot Renderer

**Files:**
- Modify: `resources/css/app.css`
- Modify: `resources/js/types/index.d.ts`
- Modify: `resources/js/Layouts/AuthenticatedLayout.tsx`
- Modify: `resources/js/Layouts/Fm27Layout.tsx`
- Create: `resources/js/Layouts/CustomHtmlShellLayout.tsx`
- Create: `resources/js/Pages/Dashboard/Partials/CustomHtmlSlotPortalView.tsx`
- Modify: `resources/js/Pages/Dashboard.tsx`

**Interfaces:**
- Consumes: `activeTemplate` from `usePage<PageProps>().props` (`slug`, `name`, `layout_shell`, `portal_layout`, `css_url`, `layout_html`, `portal_html`, `options`).
- Produces:
  - `TemplateManifest` interface in `resources/js/types/index.d.ts`.
  - Dynamic `<link id="cms-active-template-css">` injection in `AuthenticatedLayout.tsx` only when `activeTemplate.css_url` is non-null.
  - Lazy-loaded `Fm27Layout` (`React.lazy`) in `AuthenticatedLayout.tsx` when `activeTemplate.layout_shell === 'dual-topbar-widescreen'`, and lazy-loaded `CustomHtmlShellLayout` (`React.lazy`) when `activeTemplate.layout_shell === 'custom-html-shell'` (rendering uploaded `layout.html` with `[slot:brand-logo]`, `[slot:main-nav]`, `[slot:sub-nav]`, `[slot:search-trigger]`, `[slot:user-menu]`, `[slot:page-header]`, and `[slot:page-content]`).
  - Lazy-loaded `Fm27AdminPortalView` and `CustomHtmlSlotPortalView` (`React.lazy`) in `Dashboard.tsx` supporting 9 interactive widget slots (`[slot:quick-modules]`, `[slot:kpi-cards]`, `[slot:staff-table]`, `[slot:finance-chart]`, `[slot:vision-panel]`, `[slot:attendance-today]`, `[slot:facilities-list]`, `[slot:audit-logs]`, `[slot:role-switcher]`).

- [ ] **Step 1: Isolate core `resources/css/app.css` and add `TemplateManifest` type to `resources/js/types/index.d.ts`**

- In `resources/css/app.css`, keep only the clean `@tailwind` directives and default base body style (all FM27 CSS rules now live inside the `fm27` add-on template's `theme.css` file generated by `TemplateService::installFm27Addon()`).
- In `resources/js/types/index.d.ts`, define `TemplateManifest` and add `activeTemplate?: TemplateManifest` to `PageProps`.

- [ ] **Step 2: Create `resources/js/Pages/Dashboard/Partials/CustomHtmlSlotPortalView.tsx`**

- Replaces tokens `{{school_name}}`, `{{school_npsn}}`, `{{school_address}}`, `{{total_students}}`, `{{candidate_students}}`, `{{total_teachers}}`, `{{total_staff}}`, `{{total_classes}}`, `{{total_cash_balance}}`, `{{total_unpaid_amount}}` in `portalHtml`.
- Splits by slot markers (`[slot:quick-modules]`, `[slot:staff-table]`, `[slot:finance-summary]`, `[slot:audit-logs]`) and renders live interactive React components in place of those slots.

- [ ] **Step 3: Refactor `AuthenticatedLayout.tsx`, `Fm27Layout.tsx`, and `Dashboard.tsx` to use `activeTemplate` & `React.lazy` without Dark/Light navbar toggles**

- Remove the `⚽ Layout FM27` / `⇄ Layout Modern` toggle buttons from `AuthenticatedLayout.tsx` and `Fm27Layout.tsx`.
- In `AuthenticatedLayout.tsx`, manage the `<link id="cms-active-template-css">` tag in `useEffect` based on `activeTemplate?.css_url` and render `<Suspense><LazyFm27Layout>` only when `activeTemplate?.layout_shell === 'dual-topbar-widescreen'`.
- In `Dashboard.tsx`, check `activeTemplate?.portal_layout` (`'fm27-split-workspace'`, `'custom-html-slots'`, or default `'modern-app-launcher'`) and lazy-load the add-on view accordingly.

---

### Task 3: CMS Template Gallery & Upload Manager UI (`SchoolTemplatesTab.tsx`)

**Files:**
- Create: `resources/js/Pages/Settings/Partials/SchoolTemplatesTab.tsx`
- Modify: `resources/js/Pages/Settings/Partials/SchoolIdentityTab.tsx`
- Modify: `resources/js/Pages/Settings/Index.tsx`

**Interfaces:**
- Consumes: `installedTemplates: TemplateManifest[]` and `activeTemplate: TemplateManifest` from `SettingsIndexProps`.
- Calls backend routes:
  - `route('settings.templates.activate', slug)` (`PUT`)
  - `route('settings.templates.upload')` (`POST` multipart `template_zip`)
  - `route('settings.templates.install-fm27')` (`POST`)
  - `route('settings.templates.download', slug)` (`GET`)
  - `route('settings.templates.destroy', slug)` (`DELETE`)

- [ ] **Step 1: Create `resources/js/Pages/Settings/Partials/SchoolTemplatesTab.tsx` and update `SchoolIdentityTab.tsx` & `Settings/Index.tsx`**

- Remove the inline `ui_theme` cards from `SchoolIdentityTab.tsx`.
- Create `SchoolTemplatesTab.tsx` displaying:
  - Header & penjelasan sistem CMS Template (hanya 1 template aktif yang dimuat di browser).
  - Panel **Upload File Template Baru (`.zip`)** + Tombol **"Instal / Pulihkan Paket Template Tambahan FM27"** & **"Unduh Paket `.zip` FM27 (Contoh Struktur Template)"**.
  - Grid **Galeri Template Terinstal** yang membedakan **Template Bawaan Inti (`modern`)** dan **Template Tambahan (`fm27` & hasil upload `.zip`)**, lengkap dengan status `Aktif Digunakan`, jenis `layout_shell`, `portal_layout`, versi, pembuat, tombol **Aktifkan Template**, **Unduh `.zip`**, dan **Hapus Template**.
- Add tab `"templates"` (`🎨 Template Desain (CMS)`) to `resources/js/Pages/Settings/Index.tsx`.

- [ ] **Step 2: Run frontend build & full backend tests to verify everything passes**

Run: `cmd /c "npm run build"` and `php artisan test --filter="CmsTemplateEngineTest|SchoolPresetAndPublicCmsTest|BootingOptimizationTest"`
Expected: `npm run build` exits with code 0 (producing separate lazy chunks for `Fm27Layout` and `Fm27AdminPortalView`), and all PHPUnit tests pass.
