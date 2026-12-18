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

        if ($request->boolean('remove_logo')) {
            $oldLogo = $this->settingService->get('school_logo');
            if ($oldLogo && Storage::disk('public')->exists($oldLogo)) {
                Storage::disk('public')->delete($oldLogo);
            }
            $data['school_logo'] = null;
        } elseif ($request->hasFile('school_logo')) {
            $oldLogo = $this->settingService->get('school_logo');
            if ($oldLogo && Storage::disk('public')->exists($oldLogo)) {
                Storage::disk('public')->delete($oldLogo);
            }
            $path = $request->file('school_logo')->store('school_logos', 'public');
            $data['school_logo'] = $path;
        }

        unset($data['remove_logo']);
        $this->settingService->updateMany($data);

        return redirect()->back()->with('success', 'Pengaturan sistem berhasil diperbarui.');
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
