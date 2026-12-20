<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateSettingCmsRequest;
use App\Http\Requests\UpdateSettingPresetRequest;
use App\Http\Requests\UpdateSettingRequest;
use App\Http\Requests\UpdateSettingTerminologyRequest;
use App\Http\Requests\UpdateSettingThemeRequest;
use App\Models\AuditLog;
use App\Services\SchoolPresetService;
use App\Services\SettingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function __construct(
        protected SettingService $settingService,
        protected SchoolPresetService $presetService
    ) {}

    /**
     * Display the settings configuration page.
     */
    public function index(Request $request): Response
    {
        $allSettings = $this->settingService->all();
        $currentPreset = $allSettings['school_preset'] ?? 'reguler_formal';

        return Inertia::render('Settings/Index', [
            'settings' => $allSettings,
            'presets' => SchoolPresetService::PRESETS,
            'currentPreset' => $currentPreset,
            'terminology' => $this->presetService->getTerminology(),
            'cmsData' => $this->presetService->getCmsData(),
            'installedTemplates' => app(\App\Services\TemplateService::class)->getInstalledTemplates(),
            'activeTab' => $request->query('tab', 'general'),
        ]);
    }

    /**
     * Update system settings.
     */
    public function update(UpdateSettingRequest $request): RedirectResponse
    {
        $data = $request->validated();

        if (! empty($data['ui_theme'])) {
            $data['active_template'] = $data['ui_theme'];
        }

        $this->syncPublicImageSetting($request, $data, 'school_logo', 'remove_logo', 'school_logos');
        $this->syncPublicImageSetting($request, $data, 'school_favicon', 'remove_favicon', 'school_favicons');

        $this->settingService->updateMany($data);

        return redirect()->back()->with('success', 'Pengaturan sistem berhasil diperbarui.');
    }

    /**
     * Handle upload or removal of a public image setting (logo/favicon).
     *
     * @param  array<string, mixed>  $data
     */
    private function syncPublicImageSetting(
        Request $request,
        array &$data,
        string $settingKey,
        string $removeKey,
        string $directory
    ): void {
        if ($request->boolean($removeKey)) {
            $oldPath = $this->settingService->get($settingKey);
            if ($oldPath && Storage::disk('public')->exists($oldPath)) {
                Storage::disk('public')->delete($oldPath);
            }
            $data[$settingKey] = null;
        } elseif ($request->hasFile($settingKey)) {
            $oldPath = $this->settingService->get($settingKey);
            if ($oldPath && Storage::disk('public')->exists($oldPath)) {
                Storage::disk('public')->delete($oldPath);
            }
            $data[$settingKey] = $request->file($settingKey)->store($directory, 'public');
        } else {
            unset($data[$settingKey]);
        }

        unset($data[$removeKey]);
    }

    /**
     * Apply a predefined school preset.
     */
    public function updatePreset(UpdateSettingPresetRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->presetService->applyPreset($validated['school_preset']);

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'action' => 'update',
            'module' => 'settings',
            'description' => "Menerapkan Preset Sekolah: {$validated['school_preset']}",
            'ip_address' => $request->ip(),
        ]);

        return redirect()->back()->with('success', 'Preset sistem sekolah dan kamus istilah berhasil diterapkan.');
    }

    /**
     * Update public CMS website content.
     */
    public function updateCms(UpdateSettingCmsRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->presetService->updateCmsContent($validated);

        return redirect()->back()->with('success', 'Konten website profil publik sekolah berhasil diperbarui.');
    }

    /**
     * Update custom individual terminology.
     */
    public function updateTerminology(UpdateSettingTerminologyRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->presetService->updateCustomTerminology($validated);

        return redirect()->back()->with('success', 'Kamus istilah dinamis berhasil disesuaikan.');
    }

    /**
     * Quick switch UI Theme / Layout mode (modern vs fm27).
     */
    public function updateTheme(UpdateSettingThemeRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        app(\App\Services\TemplateService::class)->activateTemplate($validated['ui_theme']);

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'action' => 'update',
            'module' => 'settings',
            'description' => "Mengubah Tema & Layout Antarmuka ke: {$validated['ui_theme']}",
            'ip_address' => $request->ip(),
        ]);

        $label = $validated['ui_theme'] === 'fm27' ? 'FM27 Tactical Widescreen ERP' : 'Modern SaaS (Default Sidebar)';

        return redirect()->back()->with('success', "Tampilan aplikasi berhasil diubah ke mode {$label}.");
    }
}
