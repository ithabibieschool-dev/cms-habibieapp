<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use ZipArchive;

class TemplateService
{
    protected const FORBIDDEN_EXTENSIONS = [
        'php', 'phar', 'phtml', 'php3', 'php4', 'php5', 'php7', 'php8',
        'exe', 'sh', 'bat', 'cmd', 'com', 'msi', 'dll', 'so', 'py', 'rb', 'pl', 'cgi', 'js', 'mjs', 'cjs',
    ];

    protected const ALLOWED_FILENAMES = [
        'template.json',
        'theme.css',
        'layout.html',
        'portal.html',
        'preview.svg',
        'preview.png',
        'preview.jpg',
        'preview.jpeg',
        'preview.webp',
    ];

    public function __construct(
        protected SettingService $settingService
    ) {}

    /**
     * Get the single built-in default template ('modern').
     *
     * @return array<string, mixed>
     */
    public function getBuiltInTemplate(): array
    {
        return [
            'slug' => 'modern',
            'name' => 'Modern SaaS (Default Sidebar)',
            'version' => '2.0.0',
            'author' => 'Habibie School Core',
            'description' => 'Tampilan standar bawaan sistem dengan navigasi Sidebar vertikal di kiri, App Launcher Cards yang bersih, dan tata letak responsif.',
            'preview_color' => '#005A9C',
            'layout_shell' => 'sidebar-left',
            'portal_layout' => 'modern-app-launcher',
            'is_builtin' => true,
            'is_deletable' => false,
            'css_url' => null,
            'preview_url' => null,
            'has_custom_layout_html' => false,
            'has_custom_portal_html' => false,
            'options' => [
                'full_width_pages' => false,
                'dense_tables' => false,
                'show_clock_in_topbar' => false,
            ],
        ];
    }

    /**
     * Get all installed templates (1 built-in 'modern' + any installed add-on templates in storage).
     *
     * @return array<int, array<string, mixed>>
     */
    public function getInstalledTemplates(): array
    {
        $activeSlug = $this->getActiveSlug();
        $builtIn = $this->getBuiltInTemplate();
        $builtIn['is_active'] = ($activeSlug === 'modern');

        $templates = [$builtIn];

        $disk = Storage::disk('public');
        if ($disk->exists('templates')) {
            $directories = $disk->directories('templates');
            foreach ($directories as $dir) {
                $slug = basename($dir);
                if ($slug === 'modern') {
                    continue;
                }

                $manifestPath = "{$dir}/template.json";
                if (! $disk->exists($manifestPath)) {
                    continue;
                }

                $rawJson = $disk->get($manifestPath);
                $decoded = json_decode((string) $rawJson, true);
                if (! is_array($decoded) || empty($decoded['name'])) {
                    continue;
                }

                $resolvedSlug = Str::slug((string) ($decoded['slug'] ?? $slug));
                $cssExists = $disk->exists("{$dir}/theme.css");
                $layoutHtmlExists = $disk->exists("{$dir}/layout.html");
                $portalHtmlExists = $disk->exists("{$dir}/portal.html");

                $previewUrl = null;
                foreach (['preview.svg', 'preview.png', 'preview.jpg', 'preview.webp'] as $previewFile) {
                    if ($disk->exists("{$dir}/{$previewFile}")) {
                        $previewUrl = "/storage/{$dir}/{$previewFile}";
                        break;
                    }
                }

                $templates[] = [
                    'slug' => $resolvedSlug,
                    'name' => (string) $decoded['name'],
                    'version' => (string) ($decoded['version'] ?? '1.0.0'),
                    'author' => (string) ($decoded['author'] ?? 'Custom Designer'),
                    'description' => (string) ($decoded['description'] ?? 'Template desain tambahan CMS.'),
                    'preview_color' => (string) ($decoded['preview_color'] ?? '#14171D'),
                    'layout_shell' => (string) ($decoded['layout_shell'] ?? ($layoutHtmlExists ? 'custom-html-shell' : 'sidebar-left')),
                    'portal_layout' => (string) ($decoded['portal_layout'] ?? ($portalHtmlExists ? 'custom-html-slots' : 'modern-app-launcher')),
                    'is_builtin' => false,
                    'is_deletable' => true,
                    'is_active' => ($activeSlug === $resolvedSlug),
                    'css_url' => $cssExists ? "/storage/{$dir}/theme.css?v=" . urlencode((string) ($decoded['version'] ?? '1.0.0')) : null,
                    'preview_url' => $previewUrl,
                    'has_custom_layout_html' => $layoutHtmlExists,
                    'has_custom_portal_html' => $portalHtmlExists,
                    'options' => is_array($decoded['options'] ?? null) ? $decoded['options'] : [],
                ];
            }
        }

        // If the configured activeSlug was not found among installed add-ons, mark 'modern' as active
        $hasActive = collect($templates)->contains(fn ($t) => ! empty($t['is_active']));
        if (! $hasActive) {
            $templates[0]['is_active'] = true;
        }

        return $templates;
    }

    /**
     * Get the currently active template manifest (including layout_html & portal_html if active).
     * Automatically falls back to built-in 'modern' if the active add-on template is missing.
     *
     * @return array<string, mixed>
     */
    public function getActiveTemplate(): array
    {
        return Cache::remember('cms_active_template', 300, function () {
            $installed = $this->getInstalledTemplates();
            $active = collect($installed)->firstWhere('is_active', true) ?? $this->getBuiltInTemplate();

            $slug = $active['slug'];
            if ($slug !== 'modern') {
                $disk = Storage::disk('public');
                $dir = "templates/{$slug}";

                if ($disk->exists("{$dir}/layout.html")) {
                    $active['layout_html'] = $this->sanitizeHtml((string) $disk->get("{$dir}/layout.html"));
                } else {
                    $active['layout_html'] = null;
                }

                if ($disk->exists("{$dir}/portal.html")) {
                    $active['portal_html'] = $this->sanitizeHtml((string) $disk->get("{$dir}/portal.html"));
                } else {
                    $active['portal_html'] = null;
                }
            } else {
                $active['layout_html'] = null;
                $active['portal_html'] = null;
            }

            return $active;
        });
    }

    /**
     * Resolve the active template slug from settings.
     */
    public function getActiveSlug(): string
    {
        $slug = (string) ($this->settingService->get('active_template')
            ?? $this->settingService->get('ui_theme', 'modern'));

        return $slug !== '' ? $slug : 'modern';
    }

    /**
     * Activate a template by slug.
     *
     * @return array<string, mixed>
     */
    public function activateTemplate(string $slug): array
    {
        $slug = Str::slug($slug);

        // If activating fm27 or emerald-heritage and its add-on files are not yet extracted to storage, install automatically
        if ($slug === 'fm27' && ! Storage::disk('public')->exists('templates/fm27/template.json')) {
            $this->installFm27Addon();
        }
        if ($slug === 'emerald-heritage' && ! Storage::disk('public')->exists('templates/emerald-heritage/template.json')) {
            $this->installEmeraldHeritageAddon();
        }

        $installed = $this->getInstalledTemplates();
        $target = collect($installed)->firstWhere('slug', $slug);

        if (! $target) {
            throw new RuntimeException("Template '{$slug}' tidak ditemukan atau belum diinstal.");
        }

        $this->settingService->set('active_template', $slug, 'identity', 'string');
        $this->settingService->set('ui_theme', $slug, 'identity', 'string');
        Cache::forget('cms_active_template');

        return $this->getActiveTemplate();
    }

    /**
     * Delete an add-on template by slug. Built-in 'modern' cannot be deleted.
     */
    public function deleteTemplate(string $slug): void
    {
        $slug = Str::slug($slug);
        if ($slug === 'modern') {
            throw new RuntimeException('Template bawaan inti (Modern SaaS) tidak dapat dihapus.');
        }

        $disk = Storage::disk('public');
        $dir = "templates/{$slug}";

        if (! $disk->exists($dir)) {
            throw new RuntimeException("Paket template '{$slug}' tidak ditemukan di penyimpanan.");
        }

        if ($this->getActiveSlug() === $slug) {
            $this->settingService->set('active_template', 'modern', 'identity', 'string');
            $this->settingService->set('ui_theme', 'modern', 'identity', 'string');
        }

        $disk->deleteDirectory($dir);
        Cache::forget('cms_active_template');
    }

    /**
     * Install an add-on template from an uploaded .zip archive.
     *
     * @return array<string, mixed>
     */
    public function installFromZip(UploadedFile $zipFile): array
    {
        $zip = new ZipArchive();
        $realPath = $zipFile->getRealPath();

        if (! $realPath || $zip->open($realPath) !== true) {
            throw new RuntimeException('Gagal membuka berkas arsip .zip template.');
        }

        $extractedFiles = [];

        try {
            for ($i = 0; $i < $zip->numFiles; $i++) {
                $stat = $zip->statIndex($i);
                $entryName = $stat['name'] ?? '';

                if ($entryName === '' || str_ends_with($entryName, '/')) {
                    continue;
                }

                // Prevent path traversal
                if (str_contains($entryName, '..') || str_starts_with($entryName, '/') || str_starts_with($entryName, '\\')) {
                    throw new RuntimeException('Arsip .zip mengandung jalur direktori tidak sah (path traversal).');
                }

                $baseName = basename($entryName);
                $ext = strtolower(pathinfo($baseName, PATHINFO_EXTENSION));

                if (in_array($ext, self::FORBIDDEN_EXTENSIONS, true)) {
                    throw new RuntimeException("Arsip .zip ditolak karena mengandung berkas terlarang (.{$ext}).");
                }

                if (in_array($baseName, self::ALLOWED_FILENAMES, true)) {
                    $content = $zip->getFromIndex($i);
                    if ($content !== false) {
                        $extractedFiles[$baseName] = $content;
                    }
                }
            }
        } finally {
            $zip->close();
        }

        if (empty($extractedFiles['template.json'])) {
            throw new RuntimeException('Paket .zip wajib menyertakan berkas manifest template.json.');
        }

        if (empty($extractedFiles['theme.css'])) {
            throw new RuntimeException('Paket .zip wajib menyertakan berkas stylesheet theme.css.');
        }

        $manifest = json_decode($extractedFiles['template.json'], true);
        if (! is_array($manifest) || empty($manifest['slug']) || empty($manifest['name'])) {
            throw new RuntimeException('Format template.json tidak valid. Wajib memiliki properti "slug" dan "name".');
        }

        $slug = Str::slug((string) $manifest['slug']);
        if ($slug === '' || $slug === 'modern') {
            throw new RuntimeException('Slug template tidak boleh kosong atau menggunakan nama template bawaan "modern".');
        }

        $manifest['slug'] = $slug;
        $manifest['layout_shell'] = $manifest['layout_shell']
            ?? (! empty($extractedFiles['layout.html']) ? 'custom-html-shell' : 'sidebar-left');
        $manifest['portal_layout'] = $manifest['portal_layout']
            ?? (! empty($extractedFiles['portal.html']) ? 'custom-html-slots' : 'modern-app-launcher');

        $disk = Storage::disk('public');
        $targetDir = "templates/{$slug}";

        if ($disk->exists($targetDir)) {
            $disk->deleteDirectory($targetDir);
        }

        $disk->put("{$targetDir}/template.json", json_encode($manifest, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
        $disk->put("{$targetDir}/theme.css", $extractedFiles['theme.css']);

        if (! empty($extractedFiles['layout.html'])) {
            $disk->put("{$targetDir}/layout.html", $this->sanitizeHtml($extractedFiles['layout.html']));
        }

        if (! empty($extractedFiles['portal.html'])) {
            $disk->put("{$targetDir}/portal.html", $this->sanitizeHtml($extractedFiles['portal.html']));
        }

        foreach (['preview.svg', 'preview.png', 'preview.jpg', 'preview.jpeg', 'preview.webp'] as $img) {
            if (! empty($extractedFiles[$img])) {
                $disk->put("{$targetDir}/{$img}", $extractedFiles[$img]);
            }
        }

        Cache::forget('cms_active_template');

        return collect($this->getInstalledTemplates())->firstWhere('slug', $slug) ?? $manifest;
    }

    /**
     * Install or restore the FM27 Tactical Widescreen ERP add-on template package into storage.
     *
     * @return array<string, mixed>
     */
    public function installFm27Addon(): array
    {
        $disk = Storage::disk('public');
        $dir = 'templates/fm27';

        $manifest = [
            'slug' => 'fm27',
            'name' => 'FM27 Tactical Widescreen ERP',
            'version' => '1.3.1',
            'author' => 'Habibie School Studio',
            'description' => 'Template tambahan bergaya Football Manager: Navigasi Dual-Topbar horizontal (#14171D & #D8DDE3), workspace layar penuh padat informasi, grafik kas, tabel staf & modal atribut kompetensi 1-20.',
            'preview_color' => '#14171D',
            'layout_shell' => 'dual-topbar-widescreen',
            'portal_layout' => 'fm27-split-workspace',
            'options' => [
                'full_width_pages' => true,
                'dense_tables' => true,
                'show_clock_in_topbar' => true,
            ],
        ];

        $css = <<<'CSS'
/* =========================================================
   FM27 Widescreen High-Density Light Skin (Global & Inner Pages)
   ========================================================= */
body.theme-fm27,
.theme-fm27,
.theme-fm27 *,
.theme-fm27 .font-mono,
.theme-fm27 .font-sans {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
}

body.theme-fm27,
.theme-fm27 {
  background-color: #C7CDD4 !important;
  color: #161B22 !important;
  font-size: 12px !important;
}

.theme-fm27 ::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}
.theme-fm27 ::-webkit-scrollbar-track {
  background: #D8DDE3;
}
.theme-fm27 ::-webkit-scrollbar-thumb {
  background: #949FA9;
  border-radius: 2px;
}

/* 1. FM27 Core Panel & Top Card Classes */
.fm-panel {
  background-color: #F2F4F7;
  border: 1px solid #B8C0C9;
  border-radius: 5px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}

.fm-top-card {
  background-color: #D9DEE4;
  border: 1px solid #B5BDC6;
  border-radius: 4px;
  transition: all 0.15s ease;
}
.fm-top-card:hover {
  background-color: #E5E9EE;
  border-color: #8C97A4;
}

.attr-badge {
  font-weight: 700;
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 3px;
  text-align: center;
  min-width: 24px;
  display: inline-block;
}
.attr-high {
  background-color: #D1FAE5;
  color: #047857;
}
.attr-med {
  background-color: #FEF3C7;
  color: #B45309;
}

/* 2. Module Page Header Bar (.fm-page-header) */
.theme-fm27 .fm-page-header {
  background-color: #F2F4F7 !important;
  border: 1px solid #B8C0C9 !important;
  border-radius: 5px !important;
}
.theme-fm27 .fm-page-header h1,
.theme-fm27 .fm-page-header h2,
.theme-fm27 .fm-page-header h3 {
  font-size: 12px !important;
  font-weight: 900 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.025em !important;
  color: #161B22 !important;
  line-height: 1.3 !important;
}
.theme-fm27 .fm-page-header p {
  font-size: 11px !important;
  color: #4B5563 !important;
  margin-top: 1px !important;
}

/* 3. Widescreen Page Container & Tight Tactical Spacing */
.theme-fm27 main > div:not(.fm-page-header) {
  max-width: 100% !important;
  width: 100% !important;
  padding: 0 !important;
  margin: 0 !important;
}
.theme-fm27 .max-w-7xl,
.theme-fm27 .max-w-6xl,
.theme-fm27 .max-w-5xl,
.theme-fm27 .max-w-4xl {
  max-width: 100% !important;
}
.theme-fm27 main .space-y-8 > :not([hidden]) ~ :not([hidden]),
.theme-fm27 main .space-y-6 > :not([hidden]) ~ :not([hidden]),
.theme-fm27 main .space-y-5 > :not([hidden]) ~ :not([hidden]),
.theme-fm27 main .space-y-4 > :not([hidden]) ~ :not([hidden]) {
  margin-top: 0.5rem !important;
}
.theme-fm27 main .gap-6,
.theme-fm27 main .gap-5,
.theme-fm27 main .gap-4,
.theme-fm27 main .gap-3.5 {
  gap: 0.5rem !important;
}

/* 4. Transform All Inner Page Cards into .fm-panel (#F2F4F7) */
.theme-fm27 main .bg-white,
.theme-fm27 main .bg-canvas-surface {
  background-color: #F2F4F7 !important;
  border-color: #B8C0C9 !important;
  border-radius: 5px !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06) !important;
}
.theme-fm27 main .bg-white .bg-white,
.theme-fm27 main .bg-white .bg-slate-50,
.theme-fm27 main .bg-white .bg-slate-50\/80,
.theme-fm27 main .bg-white .bg-slate-50\/70,
.theme-fm27 main .bg-white .bg-gray-50,
.theme-fm27 main .fm-panel .bg-white {
  background-color: #FFFFFF !important;
  border-color: #C8D0D8 !important;
  border-radius: 4px !important;
}
.theme-fm27 main .rounded-3xl,
.theme-fm27 main .rounded-2xl {
  border-radius: 5px !important;
}
.theme-fm27 main .rounded-xl,
.theme-fm27 main .rounded-lg {
  border-radius: 4px !important;
}
.theme-fm27 main .p-6,
.theme-fm27 main .p-8,
.theme-fm27 main .sm\:p-6,
.theme-fm27 main .sm\:p-8 {
  padding: 0.65rem 0.75rem !important;
}
.theme-fm27 main .p-5,
.theme-fm27 main .p-4 {
  padding: 0.55rem 0.7rem !important;
}
.theme-fm27 main .px-6,
.theme-fm27 main .sm\:px-6 {
  padding-left: 0.75rem !important;
  padding-right: 0.75rem !important;
}
.theme-fm27 main .py-5,
.theme-fm27 main .py-6 {
  padding-top: 0.55rem !important;
  padding-bottom: 0.55rem !important;
}

/* 5. Section Titles, KPI Stat Labels & Uniform Font */
.theme-fm27 main h3,
.theme-fm27 main h4 {
  font-size: 11.5px !important;
  font-weight: 800 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.02em !important;
  color: #161B22 !important;
}
.theme-fm27 main .text-3xl,
.theme-fm27 main .text-2xl,
.theme-fm27 main .text-xl.font-bold,
.theme-fm27 main .text-xl.font-extrabold,
.theme-fm27 main .text-xl.font-black,
.theme-fm27 main .text-lg.font-extrabold,
.theme-fm27 main .text-lg.font-bold {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
  font-size: 16px !important;
  font-weight: 800 !important;
  letter-spacing: -0.02em !important;
  line-height: 1.25 !important;
}
.theme-fm27 main .text-sm {
  font-size: 11.5px !important;
}

/* 6. All Tables Transformed to High-Density .fm-table */
.theme-fm27 table,
.fm-table {
  width: 100% !important;
  border-collapse: collapse !important;
}
.theme-fm27 thead,
.theme-fm27 thead tr {
  background-color: #E2E7ED !important;
  border-bottom: 1px solid #B5BDC6 !important;
}
.theme-fm27 th,
.fm-table th {
  background-color: #E2E7ED !important;
  color: #4A5568 !important;
  font-weight: 700 !important;
  font-size: 10.5px !important;
  text-transform: uppercase !important;
  letter-spacing: 0.02em !important;
  border-bottom: 1px solid #B5BDC6 !important;
  padding: 5px 8px !important;
  white-space: nowrap !important;
}
.theme-fm27 td,
.fm-table td {
  padding: 4px 8px !important;
  border-bottom: 1px solid #DCE2E8 !important;
  font-size: 11.5px !important;
  color: #161B22 !important;
  vertical-align: middle !important;
}
.theme-fm27 tbody tr {
  background-color: #F2F4F7 !important;
  transition: background-color 0.1s ease !important;
}
.theme-fm27 tbody tr:nth-child(even) {
  background-color: #F8FAFC !important;
}
.theme-fm27 tbody tr:hover,
.fm-table tbody tr:hover {
  background-color: #DCE6F4 !important;
}

/* 7. Tactical Buttons, Tab Bars, Form Inputs & Badges */
.theme-fm27 main button.bg-indigo-600,
.theme-fm27 main button.bg-brand-primary,
.theme-fm27 main button.bg-blue-600,
.theme-fm27 main a.bg-indigo-600,
.theme-fm27 main a.bg-brand-primary,
.theme-fm27 main a.bg-blue-600 {
  background-color: #1565D8 !important;
  border-color: #104FB0 !important;
  color: #FFFFFF !important;
  border-radius: 4px !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  padding: 4px 10px !important;
  min-height: 28px !important;
}
.theme-fm27 main button.bg-indigo-600:hover,
.theme-fm27 main button.bg-brand-primary:hover,
.theme-fm27 main button.bg-blue-600:hover,
.theme-fm27 main a.bg-indigo-600:hover,
.theme-fm27 main a.bg-brand-primary:hover,
.theme-fm27 main a.bg-blue-600:hover {
  background-color: #104FB0 !important;
}
.theme-fm27 main button.bg-emerald-600,
.theme-fm27 main a.bg-emerald-600 {
  background-color: #16A34A !important;
  border-radius: 4px !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  padding: 4px 10px !important;
  min-height: 28px !important;
}
.theme-fm27 main button.bg-white,
.theme-fm27 main a.bg-white,
.theme-fm27 main button.bg-slate-100,
.theme-fm27 main a.bg-slate-100 {
  background-color: #E2E6EC !important;
  border: 1px solid #B5BDC6 !important;
  color: #1F2937 !important;
  border-radius: 4px !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  padding: 4px 10px !important;
  min-height: 28px !important;
}
.theme-fm27 main button.bg-white:hover,
.theme-fm27 main a.bg-white:hover,
.theme-fm27 main button.bg-slate-100:hover,
.theme-fm27 main a.bg-slate-100:hover {
  background-color: #D5DBE3 !important;
  border-color: #8C97A4 !important;
}
.theme-fm27 main input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),
.theme-fm27 main select,
.theme-fm27 main textarea,
body.theme-fm27 #modal input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),
body.theme-fm27 #modal select,
body.theme-fm27 #modal textarea {
  background-color: #FFFFFF !important;
  border: 1px solid #B5BDC6 !important;
  border-radius: 4px !important;
  font-size: 11.5px !important;
  padding: 4px 8px !important;
  min-height: 28px !important;
  color: #161B22 !important;
}
.theme-fm27 main label,
body.theme-fm27 #modal label {
  font-size: 11px !important;
  font-weight: 700 !important;
  color: #374151 !important;
}
.theme-fm27 main .rounded-full {
  border-radius: 3px !important;
}

/* 8. Modals (#modal) in FM27 Style */
body.theme-fm27 #modal .bg-white {
  background-color: #F2F4F7 !important;
  border: 1px solid #8C97A4 !important;
  border-radius: 5px !important;
}
body.theme-fm27 #modal .bg-white .bg-white,
body.theme-fm27 #modal .bg-white .bg-slate-50,
body.theme-fm27 #modal .bg-white .bg-gray-50 {
  background-color: #FFFFFF !important;
  border: 1px solid #C8D0D8 !important;
  border-radius: 4px !important;
}
body.theme-fm27 #modal h2,
body.theme-fm27 #modal h3 {
  font-size: 12px !important;
  font-weight: 800 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.025em !important;
}
CSS;

        $disk->put("{$dir}/template.json", json_encode($manifest, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
        $disk->put("{$dir}/theme.css", $css);

        return collect($this->getInstalledTemplates())->firstWhere('slug', 'fm27') ?? $manifest;
    }

    /**
     * Install or restore the Emerald Heritage (Sidebar + Full-Width) add-on template package.
     *
     * @return array<string, mixed>
     */
    public function installEmeraldHeritageAddon(): array
    {
        $disk = Storage::disk('public');
        $dir = 'templates/emerald-heritage';

        $manifest = [
            'slug' => 'emerald-heritage',
            'name' => 'Emerald Heritage (Full-Width Sidebar)',
            'version' => '1.0.0',
            'author' => 'Antigravity UI Studio',
            'description' => 'Tema sidebar hijau zamrud (#09251C), aksen tembaga hangat (#A55704), kanvas krem lembut (#F8EADC & #F3D2AF), tipografi Montserrat & Inter, dengan main layout full-width.',
            'preview_color' => '#09251C',
            'layout_shell' => 'sidebar-left',
            'portal_layout' => 'modern-app-launcher',
            'options' => [
                'full_width_pages' => true,
                'dense_tables' => false,
            ],
        ];

        $css = <<<'CSS'
/* =========================================================
   Emerald Heritage — Sidebar (#09251C) + Full-Width Warm Canvas
   Palette: #09251C | #A55704 | #F3D2AF | #F8EADC
   Fonts: Montserrat (Headings) & Inter (Body/UI/Data)
   ========================================================= */
body.theme-emerald-heritage,
.theme-emerald-heritage {
  background-color: #F8EADC !important;
  color: #09251C !important;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
}

.theme-emerald-heritage h1,
.theme-emerald-heritage h2,
.theme-emerald-heritage h3,
.theme-emerald-heritage h4,
.theme-emerald-heritage header h1,
.theme-emerald-heritage header h2,
.theme-emerald-heritage .font-heading {
  font-family: 'Montserrat', 'Inter', sans-serif !important;
  letter-spacing: -0.015em;
}

/* 1. Full-Width Main Layout */
.theme-emerald-heritage main > div,
.theme-emerald-heritage .max-w-7xl,
.theme-emerald-heritage .max-w-6xl,
.theme-emerald-heritage .max-w-5xl {
  max-width: 100% !important;
  width: 100% !important;
}

.theme-emerald-heritage .bg-canvas-bg {
  background-color: #F8EADC !important;
}

/* 2. Deep Forest Emerald Sidebar (#09251C) */
.theme-emerald-heritage aside,
.theme-emerald-heritage .fixed.inset-y-0.left-0.w-72 {
  background-color: #09251C !important;
  border-right: 1px solid #164637 !important;
  color: #F8EADC !important;
}

.theme-emerald-heritage aside .bg-white,
.theme-emerald-heritage aside .border-b,
.theme-emerald-heritage aside .border-t,
.theme-emerald-heritage aside .border-line-subtle {
  background-color: #09251C !important;
  border-color: #164637 !important;
}

.theme-emerald-heritage aside h1,
.theme-emerald-heritage aside h2,
.theme-emerald-heritage aside .text-ink-main,
.theme-emerald-heritage aside .text-slate-900,
.theme-emerald-heritage aside .text-slate-800,
.theme-emerald-heritage aside .text-gray-900 {
  color: #F8EADC !important;
}

.theme-emerald-heritage aside .text-ink-muted,
.theme-emerald-heritage aside .text-slate-500,
.theme-emerald-heritage aside .text-slate-400,
.theme-emerald-heritage aside .text-gray-500 {
  color: #F3D2AF !important;
  opacity: 0.85;
}

.theme-emerald-heritage aside a,
.theme-emerald-heritage aside button {
  color: #F8EADC !important;
}

.theme-emerald-heritage aside a:hover,
.theme-emerald-heritage aside button:hover {
  background-color: #123C2E !important;
  color: #FFFFFF !important;
}

/* Active Sidebar Link */
.theme-emerald-heritage aside a.bg-brand-primary,
.theme-emerald-heritage aside a[class*="bg-indigo-"],
.theme-emerald-heritage aside a[class*="bg-brand-light"] {
  background-color: #A55704 !important;
  color: #FFFFFF !important;
  border-color: #C76F10 !important;
}

.theme-emerald-heritage aside svg {
  color: #F3D2AF !important;
}
.theme-emerald-heritage aside a.bg-brand-primary svg,
.theme-emerald-heritage aside a[class*="bg-indigo-"] svg {
  color: #FFFFFF !important;
}

/* 3. Topbar & Page Header */
.theme-emerald-heritage header {
  background-color: rgba(255, 253, 249, 0.94) !important;
  border-bottom: 1px solid #F3D2AF !important;
}

.theme-emerald-heritage header h1,
.theme-emerald-heritage header h2,
.theme-emerald-heritage main h1,
.theme-emerald-heritage main h2 {
  color: #09251C !important;
}

/* 4. Warm Cards, Panels & Tables */
.theme-emerald-heritage main .bg-white,
.theme-emerald-heritage main .bg-canvas-surface {
  background-color: #FFFDF9 !important;
  border-color: #F3D2AF !important;
}

.theme-emerald-heritage main thead,
.theme-emerald-heritage main thead tr {
  background-color: #FAF0E4 !important;
  border-bottom: 1px solid #F3D2AF !important;
}

.theme-emerald-heritage main thead th {
  color: #09251C !important;
  font-family: 'Montserrat', 'Inter', sans-serif !important;
}

.theme-emerald-heritage main tbody tr:hover {
  background-color: #FDF5EC !important;
}

/* 5. Burnished Amber-Gold Primary Actions (#A55704) */
.theme-emerald-heritage .bg-indigo-600,
.theme-emerald-heritage .bg-blue-600,
.theme-emerald-heritage .bg-brand-primary {
  background-color: #A55704 !important;
  border-color: #8A4703 !important;
  color: #FFFFFF !important;
}

.theme-emerald-heritage .hover\:bg-indigo-700:hover,
.theme-emerald-heritage .hover\:bg-blue-700:hover,
.theme-emerald-heritage .hover\:bg-brand-dark:hover {
  background-color: #8A4703 !important;
}

.theme-emerald-heritage .text-indigo-600,
.theme-emerald-heritage .text-indigo-700,
.theme-emerald-heritage .text-brand-primary {
  color: #A55704 !important;
}

.theme-emerald-heritage .bg-indigo-50,
.theme-emerald-heritage .bg-brand-light {
  background-color: #F8EADC !important;
  border-color: #F3D2AF !important;
}

.theme-emerald-heritage input:focus,
.theme-emerald-heritage select:focus,
.theme-emerald-heritage textarea:focus {
  border-color: #A55704 !important;
  --tw-ring-color: rgba(165, 87, 4, 0.25) !important;
}

/* Custom Scrollbar */
.theme-emerald-heritage ::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.theme-emerald-heritage ::-webkit-scrollbar-track {
  background: #F8EADC;
}
.theme-emerald-heritage ::-webkit-scrollbar-thumb {
  background: #C7A683;
  border-radius: 3px;
}
.theme-emerald-heritage aside ::-webkit-scrollbar-track {
  background: #09251C;
}
.theme-emerald-heritage aside ::-webkit-scrollbar-thumb {
  background: #1B4D3C;
}
CSS;

        $previewSvg = <<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" fill="none">
  <rect width="320" height="180" rx="8" fill="#F8EADC"/>
  <rect width="74" height="180" fill="#09251C"/>
  <rect x="12" y="16" width="50" height="10" rx="3" fill="#F3D2AF" fill-opacity="0.9"/>
  <rect x="10" y="40" width="54" height="14" rx="4" fill="#A55704"/>
  <rect x="12" y="64" width="46" height="8" rx="2" fill="#F8EADC" fill-opacity="0.45"/>
  <rect x="12" y="80" width="50" height="8" rx="2" fill="#F8EADC" fill-opacity="0.45"/>
  <rect x="12" y="96" width="42" height="8" rx="2" fill="#F8EADC" fill-opacity="0.45"/>
  <rect x="74" y="0" width="246" height="24" fill="#FFFDF9"/>
  <line x1="74" y1="24" x2="320" y2="24" stroke="#F3D2AF" stroke-width="1"/>
  <rect x="86" y="34" width="70" height="36" rx="6" fill="#FFFDF9" stroke="#F3D2AF"/>
  <rect x="162" y="34" width="70" height="36" rx="6" fill="#FFFDF9" stroke="#F3D2AF"/>
  <rect x="238" y="34" width="70" height="36" rx="6" fill="#FFFDF9" stroke="#F3D2AF"/>
  <rect x="86" y="80" width="222" height="86" rx="6" fill="#FFFDF9" stroke="#F3D2AF"/>
  <rect x="86" y="80" width="222" height="18" rx="6" fill="#F3D2AF" fill-opacity="0.45"/>
  <rect x="96" y="110" width="60" height="8" rx="2" fill="#09251C" fill-opacity="0.7"/>
  <rect x="96" y="128" width="90" height="8" rx="2" fill="#09251C" fill-opacity="0.4"/>
  <rect x="248" y="140" width="48" height="14" rx="4" fill="#A55704"/>
</svg>
SVG;

        $disk->put("{$dir}/template.json", json_encode($manifest, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
        $disk->put("{$dir}/theme.css", $css);
        $disk->put("{$dir}/preview.svg", $previewSvg);
        Cache::forget('cms_active_template');

        return collect($this->getInstalledTemplates())->firstWhere('slug', 'emerald-heritage') ?? $manifest;
    }

    /**
     * Create a temporary .zip file for downloading an installed add-on template or the starter kit.
     */
    public function createTemplateZipStream(string $slug): string
    {
        $slug = Str::slug($slug);
        $tempPath = sys_get_temp_dir() . DIRECTORY_SEPARATOR . "template_{$slug}_" . uniqid() . '.zip';

        $zip = new ZipArchive();
        if ($zip->open($tempPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new RuntimeException('Gagal membuat berkas unduhan .zip.');
        }

        if ($slug === 'starter-kit') {
            $starterManifest = [
                'slug' => 'custom-school-theme',
                'name' => 'Custom School Template',
                'version' => '1.0.0',
                'author' => 'Your Studio Name',
                'description' => 'Template kustom sekolah dengan layout.html dan portal.html berbasis slot.',
                'preview_color' => '#1E293B',
                'layout_shell' => 'custom-html-shell',
                'portal_layout' => 'custom-html-slots',
                'options' => [
                    'full_width_pages' => true,
                    'dense_tables' => false,
                ],
            ];

            $starterCss = <<<'CSS'
/* Custom School Template Stylesheet */
.custom-shell-wrapper {
  min-height: 100vh;
  background-color: #F1F5F9;
  color: #0F172A;
}
.custom-topbar {
  background: linear-gradient(90deg, #0F172A 0%, #1E3A8A 100%);
  color: #FFFFFF;
  padding: 0.75rem 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.custom-subnav {
  background-color: #E2E8F0;
  border-bottom: 1px solid #CBD5E1;
  padding: 0.5rem 1.25rem;
}
CSS;

            $starterLayoutHtml = <<<'HTML'
<div class="custom-shell-wrapper flex flex-col min-h-screen">
  <header class="custom-topbar">
    <div class="flex items-center gap-4">
      [slot:brand-logo]
      [slot:main-nav]
    </div>
    <div class="flex items-center gap-3">
      [slot:search-trigger]
      <span class="text-xs opacity-80">{{current_date}} • {{current_time}}</span>
      [slot:user-menu]
    </div>
  </header>
  <div class="custom-subnav">
    [slot:sub-nav]
  </div>
  <main class="flex-1 p-4">
    [slot:page-content]
  </main>
</div>
HTML;

            $starterPortalHtml = <<<'HTML'
<div class="space-y-4">
  <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex items-center justify-between">
    <div>
      <h1 class="text-lg font-extrabold text-slate-900">Portal Eksekutif {{school_name}} (NPSN: {{school_npsn}})</h1>
      <p class="text-xs text-slate-500">Tahun Ajaran {{active_academic_year}} ({{active_semester}}) • {{total_students}} Siswa Aktif • {{total_employees}} Pegawai</p>
    </div>
    [slot:role-switcher]
  </div>

  <div>[slot:quick-modules]</div>

  <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
    <div class="lg:col-span-6 space-y-4">
      [slot:vision-panel]
      [slot:finance-chart]
    </div>
    <div class="lg:col-span-6">
      [slot:staff-table]
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
    [slot:attendance-today]
    [slot:audit-logs]
  </div>
</div>
HTML;

            $zip->addFromString('template.json', json_encode($starterManifest, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
            $zip->addFromString('theme.css', $starterCss);
            $zip->addFromString('layout.html', $starterLayoutHtml);
            $zip->addFromString('portal.html', $starterPortalHtml);
            $zip->close();

            return $tempPath;
        }

        if ($slug === 'fm27' && ! Storage::disk('public')->exists('templates/fm27/template.json')) {
            $this->installFm27Addon();
        }

        $disk = Storage::disk('public');
        $dir = "templates/{$slug}";

        if (! $disk->exists($dir)) {
            $zip->close();
            @unlink($tempPath);
            throw new RuntimeException("Template '{$slug}' tidak ditemukan untuk diunduh.");
        }

        foreach ($disk->files($dir) as $filePath) {
            $zip->addFromString(basename($filePath), (string) $disk->get($filePath));
        }

        $zip->close();

        return $tempPath;
    }

    /**
     * Strip dangerous tags (<script>, <iframe>, <object>) and inline event attributes from HTML templates.
     */
    public function sanitizeHtml(string $html): string
    {
        $clean = preg_replace('/<script\b[^>]*>(.*?)<\/script>/is', '', $html) ?? $html;
        $clean = preg_replace('/<iframe\b[^>]*>(.*?)<\/iframe>/is', '', $clean) ?? $clean;
        $clean = preg_replace('/<object\b[^>]*>(.*?)<\/object>/is', '', $clean) ?? $clean;
        $clean = preg_replace('/\s+on[a-z]+\s*=\s*(["\']).*?\1/i', '', $clean) ?? $clean;
        $clean = preg_replace('/javascript\s*:/i', '', $clean) ?? $clean;

        return $clean;
    }
}
