<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePublicTrialClassRequest;
use App\Http\Requests\StorePublicTrialInquiryRequest;
use App\Models\AcademicYear;
use App\Models\GradeLevel;
use App\Models\TrialClass;
use App\Models\TrialClassOffer;
use App\Services\SchoolPresetService;
use App\Services\SettingService;
use App\Services\TrialClassService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class PublicTrialClassController extends Controller
{
    public function __construct(
        protected TrialClassService $trialClassService,
        protected SettingService $settingService,
        protected SchoolPresetService $presetService
    ) {}

    /**
     * Menampilkan formulir pendaftaran publik mandiri Trial Class.
     */
    public function index(): Response
    {
        $academicYears = AcademicYear::orderByDesc('is_active')->orderBy('start_date')->get(['id', 'name', 'is_active', 'start_date', 'end_date']);
        $gradeLevels = GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']);
        $settings = $this->settingService->all();
        $cmsData = $this->presetService->getCmsData();

        $rawPhone = (string) ($settings['school_phone'] ?? '081234567890');
        $cleanPhone = preg_replace('/[^0-9]/', '', $rawPhone);
        if (str_starts_with($cleanPhone, '0')) {
            $cleanPhone = '62' . substr($cleanPhone, 1);
        }

        $schoolName = $settings['school_name'] ?? 'Sekolah Terpadu Bangsa';

        return Inertia::render('Public/TrialClassRegister', [
            'academicYears' => $academicYears,
            'gradeLevels' => $gradeLevels,
            'canLogin' => Route::has('login'),
            'cmsData' => $cmsData,
            'school' => [
                'name' => $schoolName,
                'school_name' => $schoolName,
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

    /**
     * Menyimpan formulir pendaftaran trial publik mandiri.
     */
    public function store(StorePublicTrialClassRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $validated['learning_type'] = $validated['learning_type'] ?? 'reguler';

        $interests = $validated['child_interests'] ?? $validated['child_interests_notes'] ?? '';
        if (!empty($validated['special_needs'])) {
            $interests = trim($interests . ' | Kebutuhan Khusus: ' . $validated['special_needs'], ' |');
        }
        $validated['child_interests_notes'] = $interests;

        $trialClass = $this->trialClassService->createLead($validated);

        return redirect()->route('public.trial-class.success', $trialClass->registration_number);
    }

    /**
     * Menampilkan tiket bukti pendaftaran trial class publik.
     */
    public function success(string $registrationNumber): Response
    {
        $trialClass = TrialClass::with(['targetGradeLevel', 'assignedTeacher', 'room'])
            ->where('registration_number', $registrationNumber)
            ->firstOrFail();

        return Inertia::render('Public/TrialClassSuccess', [
            'trialClass' => $trialClass,
            'school' => $this->settingService->all(),
        ]);
    }

    /**
     * Menampilkan formulir pendaftaran publik ringkas yang diisi orang tua (status: inquiry).
     */
    public function inquiryIndex(): Response
    {
        $settings = $this->settingService->all();
        $cmsData = $this->presetService->getCmsData();

        $rawPhone = (string) ($settings['school_phone'] ?? '081234567890');
        $cleanPhone = preg_replace('/[^0-9]/', '', $rawPhone);
        if (str_starts_with($cleanPhone, '0')) {
            $cleanPhone = '62' . substr($cleanPhone, 1);
        }

        $schoolName = $settings['school_name'] ?? 'Sekolah Terpadu Bangsa';

        return Inertia::render('Public/ParentInquiryRegister', [
            'canLogin' => Route::has('login'),
            'cmsData' => $cmsData,
            'school' => [
                'name' => $schoolName,
                'school_name' => $schoolName,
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

    /**
     * Menyimpan data minat pendaftaran dari orang tua (masuk ke daftar pre-registrasi / inquiry).
     */
    public function inquiryStore(StorePublicTrialInquiryRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $activeYearId = AcademicYear::where('is_active', true)->value('id');
        $regNo = 'INQ-' . now()->format('Ym') . '-' . str_pad((string) (TrialClass::max('id') + 1), 4, '0', STR_PAD_LEFT);

        $trialClass = TrialClass::create([
            'registration_number' => $regNo,
            'academic_year_id' => $activeYearId,
            'student_name' => $validated['student_name'] ?? null,
            'parent_name' => $validated['parent_name'],
            'parent_phone' => $validated['parent_phone'],
            'parent_address' => $validated['parent_address'],
            'parent_email' => $validated['parent_email'] ?? null,
            'child_interests_notes' => $validated['child_interests_notes'] ?? null,
            'learning_type' => 'reguler',
            'source' => 'Website Publik (Minat Daftar)',
            'status' => 'inquiry',
        ]);

        return redirect()->route('public.parent-inquiry.success', $trialClass->registration_number);
    }

    /**
     * Menampilkan halaman konfirmasi pendaftaran publik orang tua.
     */
    public function inquirySuccess(string $registrationNumber): Response
    {
        $trialClass = TrialClass::where('registration_number', $registrationNumber)
            ->firstOrFail();

        return Inertia::render('Public/ParentInquirySuccess', [
            'trialClass' => $trialClass,
            'school' => $this->settingService->all(),
        ]);
    }

    /**
     * Menampilkan laman dokumen resmi Surat Penawaran Biaya untuk orang tua calon siswa.
     */
    public function showOffer(string $offerNumber): Response
    {
        $offer = TrialClassOffer::with(['trialClass.targetGradeLevel', 'convertedStudent'])
            ->where('offer_number', $offerNumber)
            ->firstOrFail();

        return Inertia::render('Public/TrialOfferDocument', [
            'offer' => $offer,
            'school' => $this->settingService->all(),
        ]);
    }
}
