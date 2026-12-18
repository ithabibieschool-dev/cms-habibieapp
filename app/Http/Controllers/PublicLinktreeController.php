<?php

namespace App\Http\Controllers;

use App\Services\SchoolPresetService;
use App\Services\SettingService;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class PublicLinktreeController extends Controller
{
    public function __construct(
        protected SettingService $settingService,
        protected SchoolPresetService $presetService
    ) {}

    /**
     * Menampilkan halaman publik tautan bio / linktree sekolah terpadu.
     */
    public function index(): Response
    {
        $settings = $this->settingService->all();
        $cmsData = $this->presetService->getCmsData();

        $rawPhone = (string) ($settings['school_phone'] ?? '081234567890');
        $cleanPhone = preg_replace('/[^0-9]/', '', $rawPhone);
        if (str_starts_with($cleanPhone, '0')) {
            $cleanPhone = '62' . substr($cleanPhone, 1);
        }

        $schoolName = $settings['school_name'] ?? 'Sekolah Terpadu Bangsa';

        return Inertia::render('Public/Linktree', [
            'canLogin' => Route::has('login'),
            'cmsData' => $cmsData,
            'school' => [
                'name' => $schoolName,
                'npsn' => $settings['school_npsn'] ?? '10203040',
                'address' => $settings['school_address'] ?? 'Jl. Pendidikan No. 123, Nusantara',
                'phone' => $rawPhone,
                'whatsapp_number' => $cleanPhone,
                'email' => $settings['school_email'] ?? 'info@sekolah.sch.id',
                'logo' => !empty($settings['school_logo']) ? asset('storage/' . $settings['school_logo']) : null,
                'principal' => $settings['school_principal_name'] ?? 'Kepala Sekolah',
                'headline' => $settings['cms_headline'] ?? "Selamat Datang di {$schoolName}",
                'subheadline' => $settings['cms_subheadline'] ?? 'Membangun generasi cerdas, berintegritas, mandiri, dan berwawasan global.',
            ],
        ]);
    }
}
