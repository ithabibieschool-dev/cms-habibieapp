<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateCmsSlidersRequest;
use App\Models\AuditLog;
use App\Services\SchoolPresetService;
use App\Services\SettingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CmsSliderController extends Controller
{
    public function __construct(
        protected SchoolPresetService $presetService,
        protected SettingService $settingService
    ) {}

    /**
     * Menampilkan halaman manajemen slider & footer website publik.
     */
    public function index(): Response
    {
        $cmsData = $this->presetService->getCmsData();
        $settings = $this->settingService->all();

        return Inertia::render('Cms/Sliders', [
            'cmsData' => $cmsData,
            'settings' => $settings,
        ]);
    }

    /**
     * Memperbarui konten slider, kartu highlight footer, dan info bantuan footer.
     */
    public function update(UpdateCmsSlidersRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $processedSliders = [];
        foreach ($validated['sliders'] as $index => $sliderData) {
            $imageUrl = $sliderData['image'] ?? '';

            // Cek jika ada file gambar yang diunggah untuk slide ini
            if ($request->hasFile("sliders.{$index}.image_file")) {
                $file = $request->file("sliders.{$index}.image_file");
                if ($file->isValid()) {
                    $path = $file->store('cms_sliders', 'public');
                    $imageUrl = asset('storage/' . $path);
                }
            }

            // Fallback gambar jika kosong
            if (empty($imageUrl)) {
                $imageUrl = 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=80';
            }

            $processedSliders[] = [
                'id' => $sliderData['id'] ?? ('slide_' . ($index + 1) . '_' . uniqid()),
                'tag' => $sliderData['tag'],
                'title' => $sliderData['title'],
                'description' => $sliderData['description'],
                'image' => $imageUrl,
                'is_active' => filter_var($sliderData['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN),
            ];
        }

        $footerCards = $validated['footer_cards'] ?? $this->presetService->getDefaultFooterCards();
        $footerInfo = $validated['footer_info'] ?? null;

        $this->presetService->updatePublicSliders($processedSliders, $footerCards, $footerInfo);

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'action' => 'update',
            'module' => 'cms',
            'description' => 'Memperbarui konfigurasi slider dan footer website publik (' . count($processedSliders) . ' slides)',
            'ip_address' => $request->ip(),
        ]);

        return redirect()->back()->with('success', 'Konten slider dan footer website publik berhasil disimpan dan diperbarui.');
    }
}

