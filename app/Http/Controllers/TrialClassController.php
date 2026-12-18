<?php

namespace App\Http\Controllers;

use App\Http\Requests\AgreeTrialDealRequest;
use App\Http\Requests\CompleteTrialInquiryRequest;
use App\Http\Requests\ConvertTrialDealRequest;
use App\Http\Requests\FeedbackTrialClassRequest;
use App\Http\Requests\ParseTrialVoiceAcademicRequest;
use App\Http\Requests\ScanTrialObservationRequest;
use App\Http\Requests\ScheduleTrialClassRequest;
use App\Http\Requests\StoreTrialAspectSettingRequest;
use App\Http\Requests\StoreTrialClassRequest;
use App\Http\Requests\StoreTrialInquiryRequest;
use App\Http\Requests\StoreTrialObservationDiagnosticsRequest;
use App\Http\Requests\UpdateTrialAspectSettingRequest;
use App\Http\Requests\UpdateTrialClassRequest;
use App\Http\Requests\UploadTrialStudentContractRequest;
use App\Http\Requests\VerifyTrialPaymentRequest;
use App\Models\AcademicYear;
use App\Models\AdmissionFeeComponent;
use App\Models\CashAccount;
use App\Models\Employee;
use App\Models\FeeTariff;
use App\Models\GradeLevel;
use App\Models\IncomeCategory;
use App\Models\Room;
use App\Models\SchoolClass;
use App\Models\TrialClass;
use App\Models\TrialClassOffer;
use App\Services\SettingService;
use App\Services\TrialClassService;
use App\Services\TrialOfferService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrialClassController extends Controller
{
    public function __construct(
        protected TrialClassService $trialClassService,
        protected TrialOfferService $trialOfferService,
        protected SettingService $settingService
    ) {}

    /**
     * Menampilkan Dasbor Pipeline Funnel & Manajemen Trial Class.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only(['search', 'status', 'grade_level_id', 'view_mode']);
        $pipelines = $this->trialClassService->getPipelines($filters);

        // List paginasi untuk View Mode Tabel
        $listQuery = TrialClass::with([
            'academicYear',
            'targetGradeLevel',
            'assignedTeacher',
            'room',
            'latestOffer',
            'diagnostics.subject',
            'diagnostics.topic',
            'diagnostics.currentTopicLevel',
            'diagnostics.recommendedTopicLevel',
            'teacherRecommendations.teacher.subjects',
        ]);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $listQuery->where(function ($q) use ($search) {
                $q->where('student_name', 'like', "%{$search}%")
                    ->orWhere('registration_number', 'like', "%{$search}%")
                    ->orWhere('parent_name', 'like', "%{$search}%")
                    ->orWhere('parent_phone', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['grade_level_id'])) {
            $listQuery->where('target_grade_level_id', $filters['grade_level_id']);
        }

        if (!empty($filters['status'])) {
            $listQuery->where('status', $filters['status']);
        }

        $list = $listQuery->latest()->paginate(15)->withQueryString();

        $teachers = Employee::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'nip']);

        $rooms = Room::orderBy('name')->get(['id', 'name', 'code']);
        $gradeLevels = GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']);
        $academicYears = AcademicYear::orderByDesc('start_date')->get();
        $classes = SchoolClass::with('gradeLevel')->orderBy('name')->get();

        $leadStats = TrialClass::selectRaw("
            COUNT(*) as total_leads,
            COALESCE(SUM(CASE WHEN status = 'terjadwal' THEN 1 ELSE 0 END), 0) as scheduled,
            COALESCE(SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END), 0) as completed
        ")->first();

        $offerStats = TrialClassOffer::selectRaw("
            COALESCE(SUM(CASE WHEN negotiation_status IN ('draft', 'dikirim', 'dalam_negosiasi') THEN 1 ELSE 0 END), 0) as in_negotiation,
            COALESCE(SUM(CASE WHEN negotiation_status IN ('verifikasi_pembayaran', 'menunggu_pembayaran', 'menunggu_verifikasi_pembayaran') THEN 1 ELSE 0 END), 0) as payment_verification,
            COALESCE(SUM(CASE WHEN negotiation_status = 'deal_disetujui' AND converted_student_id IS NOT NULL THEN 1 ELSE 0 END), 0) as converted_deals
        ")->first();

        $totalLeads = (int) ($leadStats->total_leads ?? 0);
        $convertedDeals = (int) ($offerStats->converted_deals ?? 0);

        $stats = [
            'total_leads' => $totalLeads,
            'scheduled' => (int) ($leadStats->scheduled ?? 0),
            'completed' => (int) ($leadStats->completed ?? 0),
            'in_negotiation' => (int) ($offerStats->in_negotiation ?? 0),
            'payment_verification' => (int) ($offerStats->payment_verification ?? 0),
            'converted_deals' => $convertedDeals,
            'conversion_rate' => $totalLeads > 0 ? round(($convertedDeals / $totalLeads) * 100, 1) : 0,
        ];

        $feeTariffs = FeeTariff::where('is_active', true)
            ->with(['incomeCategory:id,name,code', 'cashAccount:id,name,type,bank_name'])
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'amount', 'fee_type', 'billing_cycle', 'cash_account_id', 'income_category_id']);

        $incomeCategories = IncomeCategory::where('is_active', true)
            ->with('defaultCashAccount:id,name,type,bank_name')
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'type', 'default_cash_account_id']);

        $cashAccounts = CashAccount::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'type', 'bank_name', 'account_number', 'current_balance']);

        $admissionFeeComponents = AdmissionFeeComponent::where('is_active', true)
            ->with(['incomeCategory:id,name,code', 'cashAccount:id,name,bank_name,account_number'])
            ->orderBy('sort_order', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        return Inertia::render('TrialClass/Index', [
            'pipelines' => $pipelines,
            'list' => $list,
            'teachers' => $teachers,
            'rooms' => $rooms,
            'gradeLevels' => $gradeLevels,
            'allGradeLevels' => GradeLevel::with(['topics.levels'])->orderBy('level_number')->get(),
            'allSubjectsWithTopics' => \App\Models\Subject::with(['topics.levels'])->orderBy('name')->get(),
            'academicYears' => $academicYears,
            'classes' => $classes,
            'feeTariffs' => $feeTariffs,
            'incomeCategories' => $incomeCategories,
            'cashAccounts' => $cashAccounts,
            'admissionFeeComponents' => $admissionFeeComponents,
            'filters' => $filters,
            'stats' => $stats,
        ]);
    }

    /**
     * Input manual calon siswa trial oleh staf internal.
     */
    public function store(StoreTrialClassRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $validated['learning_type'] = $validated['learning_type'] ?? 'reguler';

        $interests = $validated['child_interests'] ?? $validated['child_interests_notes'] ?? '';
        if (!empty($validated['special_needs'])) {
            $interests = trim($interests . ' | Kebutuhan Khusus: ' . $validated['special_needs'], ' |');
        }
        $validated['child_interests_notes'] = $interests;

        $this->trialClassService->createLead($validated, $request->user()?->id);

        return redirect()->back()->with('success', 'Calon siswa trial class berhasil didaftarkan ke pipeline.');
    }

    /**
     * Edit data pendaftaran calon siswa pada Step 1.
     */
    public function update(UpdateTrialClassRequest $request, TrialClass $trialClass): RedirectResponse
    {
        $validated = $request->validated();

        $trialClass->update($validated);

        return redirect()->back()->with('success', "Data pendaftaran calon siswa {$trialClass->student_name} berhasil diperbarui.");
    }

    /**
     * Input cepat data orang tua yang berminat mendaftarkan anaknya (status: inquiry).
     */
    public function storeInquiry(StoreTrialInquiryRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $activeYearId = AcademicYear::where('is_active', true)->value('id');
        $regNo = 'INQ-' . now()->format('Ym') . '-' . str_pad((string) (TrialClass::max('id') + 1), 4, '0', STR_PAD_LEFT);

        TrialClass::create([
            'registration_number' => $regNo,
            'academic_year_id' => $activeYearId,
            'student_name' => $validated['student_name'] ?? null,
            'parent_name' => $validated['parent_name'],
            'parent_phone' => $validated['parent_phone'],
            'parent_address' => $validated['parent_address'],
            'parent_email' => $validated['parent_email'] ?? null,
            'child_interests_notes' => $validated['child_interests_notes'] ?? null,
            'learning_type' => 'reguler',
            'status' => 'inquiry',
            'created_by' => $request->user()?->id,
        ]);

        return redirect()->back()->with('success', "Data orang tua '{$validated['parent_name']}' berhasil dicatat di daftar minat pendaftaran.");
    }

    /**
     * Lengkapi data anak setelah menghubungi orang tua, lalu lanjutkan ke Funnel 1 (Pendaftaran Baru).
     */
    public function completeInquiry(CompleteTrialInquiryRequest $request, TrialClass $trialClass): RedirectResponse
    {
        $validated = $request->validated();

        $trialClass->update([
            ...$validated,
            'status' => 'pendaftaran',
        ]);

        return redirect()->back()->with('success', "Data '{$validated['student_name']}' telah dilengkapi dan masuk ke Funnel 1: Pendaftaran Baru.");
    }

    /**
     * Penjadwalan tanggal/jam dan penugasan guru pendamping.
     */
    public function schedule(ScheduleTrialClassRequest $request, TrialClass $trialClass): RedirectResponse
    {
        $validated = $request->validated();

        $this->trialClassService->assignTeacherAndSchedule($trialClass, $validated);

        return redirect()->back()->with('success', "Jadwal trial class untuk {$trialClass->student_name} berhasil ditetapkan.");
    }

    /**
     * Simpan catatan evaluasi & observasi guru pendamping.
     */
    public function feedback(FeedbackTrialClassRequest $request, TrialClass $trialClass): RedirectResponse
    {
        if ($trialClass->status === 'selesai') {
            return redirect()->back()->with('error', 'Lembar observasi sudah selesai dan dikunci, tidak dapat diubah lagi.');
        }

        $validated = $request->validated();

        $notes = $validated['teacher_notes'] ?? $validated['teacher_feedback_notes'] ?? '';
        if (!empty($validated['recommendation'])) {
            $notes .= " | Rekomendasi: " . $validated['recommendation'];
        }
        if (!empty($validated['observation_score'])) {
            $notes .= " | Skor: " . $validated['observation_score'];
        }

        $this->trialClassService->recordTeacherFeedback($trialClass, [
            'teacher_feedback_notes' => $notes,
            'status' => $validated['status'] ?? 'selesai',
        ]);

        return redirect()->back()->with('success', 'Catatan observasi guru pendamping berhasil disimpan.');
    }

    /**
     * Generate Surat Penawaran Biaya Pendidikan baru.
     */
    public function createOffer(Request $request, TrialClass $trialClass): RedirectResponse
    {
        $stdEntrance = (float) $request->input('standard_entrance_fee', $request->input('nominal_uang_pangkal', 5000000));
        $stdSpp = (float) $request->input('standard_monthly_spp', $request->input('nominal_spp_bulanan', 500000));
        $stdUniform = (float) $request->input(
            'standard_uniform_book_fee',
            (float) $request->input('nominal_uang_seragam', 0) +
            (float) $request->input('nominal_uang_buku_modul', 0) +
            (float) $request->input('nominal_uang_kegiatan', 0)
        );

        $payload = [
            'standard_entrance_fee' => $stdEntrance,
            'standard_monthly_spp' => $stdSpp,
            'standard_uniform_book_fee' => $stdUniform,
            'custom_fee_items' => $request->input('custom_fee_items'),
            'valid_until' => $request->input('valid_until'),
            'issue_date' => $request->input('issue_date', now()->toDateString()),
            'notes' => $request->input('notes'),
        ];

        $this->trialOfferService->generateOffer($trialClass, $payload, $request->user()?->id);

        return redirect()->back()->with('success', "Surat penawaran biaya pendidikan untuk {$trialClass->student_name} berhasil diterbitkan.");
    }

    /**
     * Simpan pembaruan hasil negosiasi finansial & skema cicilan.
     */
    public function negotiate(Request $request, TrialClassOffer $offer): RedirectResponse
    {
        $negEntrance = (float) $request->input('negotiated_entrance_fee', $request->input('nominal_uang_pangkal', $offer->standard_entrance_fee));
        $negSpp = (float) $request->input('negotiated_monthly_spp', $request->input('nominal_spp_bulanan', $offer->standard_monthly_spp));
        $discount = (float) $request->input('discount_amount', $request->input('discount_uang_pangkal', 0));
        $scheme = $request->input('payment_scheme', 'lunas_tunai');
        $installmentCount = (int) $request->input('installment_count', 1);
        $downPayment = (float) $request->input('down_payment', 0);
        $installmentStartMonth = $request->input('installment_start_month');
        $installmentDueDay = $request->input('installment_due_day');
        $notes = $request->input('negotiation_notes', $request->input('notes', ''));

        $statusMap = [
            'negotiation' => 'dalam_negosiasi',
            'accepted' => 'verifikasi_pembayaran',
            'verifikasi_pembayaran' => 'verifikasi_pembayaran',
            'menunggu_pembayaran' => 'verifikasi_pembayaran',
            'rejected' => 'batal',
            'dalam_negosiasi' => 'dalam_negosiasi',
            'deal_disetujui' => 'deal_disetujui',
            'batal' => 'batal',
            'draft' => 'draft',
            'dikirim' => 'dikirim',
        ];
        $rawStatus = $request->input('negotiation_status', $request->input('status', 'dalam_negosiasi'));
        $status = $statusMap[$rawStatus] ?? 'dalam_negosiasi';

        $payload = [
            'negotiated_entrance_fee' => $negEntrance,
            'negotiated_monthly_spp' => $negSpp,
            'discount_amount' => $discount,
            'discount_notes' => $notes,
            'custom_fee_items' => $request->input('custom_fee_items'),
            'payment_scheme' => $scheme,
            'installment_count' => $installmentCount,
            'down_payment' => $downPayment,
            'installment_start_month' => $installmentStartMonth,
            'installment_due_day' => $installmentDueDay ? (int) $installmentDueDay : null,
            'negotiation_status' => $status,
            'negotiation_notes' => $notes,
        ];

        $this->trialOfferService->updateNegotiation($offer, $payload);

        return redirect()->back()->with('success', 'Hasil negosiasi biaya dan skema pembayaran berhasil diperbarui.');
    }

    /**
     * Verifikasi Pembayaran Calon Siswa (Item Lunas vs Belum Lunas & Upload Bukti Transfer).
     */
    public function verifyPayment(VerifyTrialPaymentRequest $request, TrialClassOffer $offer): RedirectResponse
    {
        $request->validated();

        $receiptPaths = [];
        if ($request->hasFile('payment_receipt_files')) {
            foreach ($request->file('payment_receipt_files') as $file) {
                if ($file && $file->isValid()) {
                    $receiptPaths[] = $file->store('billing/receipts', 'public');
                }
            }
        }
        if ($request->hasFile('payment_receipt_file')) {
            $file = $request->file('payment_receipt_file');
            if ($file && $file->isValid()) {
                $receiptPaths[] = $file->store('billing/receipts', 'public');
            }
        }

        $payload = [
            'paid_items' => $request->input('paid_items', []),
            'payment_receipt_paths' => $receiptPaths,
            'payment_receipt_path' => $receiptPaths[0] ?? null,
            'payment_method' => $request->input('payment_method', 'transfer_bank'),
            'payment_notes' => $request->input('payment_notes'),
        ];

        $this->trialOfferService->verifyPayment($offer, $payload, $request->user()?->id);

        return redirect()->back()->with('success', "Status verifikasi pembayaran untuk calon siswa {$offer->trialClass->student_name} berhasil diperbarui.");
    }

    /**
     * Konfirmasi Kesepakatan (Deal) di Step 4 dengan unggah berkas surat penawaran / persetujuan orang tua.
     * Mengarahkan calon siswa langsung ke Step 5 (Verifikasi Pembayaran).
     */
    public function agreeDeal(AgreeTrialDealRequest $request, TrialClassOffer $offer): RedirectResponse
    {
        $request->validated();

        $contractPath = $request->file('contract_file')->store('trial_class/contracts', 'public');

        $this->trialOfferService->approveDeal($offer, [
            'contract_file_path' => $contractPath,
            'notes' => $request->input('notes'),
        ], $request->user()?->id);

        return redirect()->back()->with('success', "Kesepakatan biaya (Deal) calon siswa {$offer->trialClass->student_name} berhasil dikonfirmasi. Calon siswa berlanjut ke tahap Verifikasi Pembayaran.");
    }

    /**
     * Konversi: Penerimaan Siswa Resmi ke Buku Induk & Otomatis Menerbitkan Tagihan/Invoice.
     */
    public function convertDeal(ConvertTrialDealRequest $request, TrialClassOffer $offer): RedirectResponse
    {
        $request->validated();

        $classId = $request->input('school_class_id', $request->input('class_id'));
        if (!$classId) {
            return redirect()->back()->withErrors(['class_id' => 'Rombongan belajar (kelas) wajib dipilih.']);
        }

        $contractFilePath = $offer->contract_file_path;
        if ($request->hasFile('contract_file')) {
            $contractFilePath = $request->file('contract_file')->store('trial_class/contracts', 'public');
        }

        $paymentReceiptPaths = [];

        // Dukung multi-file upload
        if ($request->hasFile('payment_receipt_files')) {
            foreach ($request->file('payment_receipt_files') as $file) {
                if ($file && $file->isValid()) {
                    $paymentReceiptPaths[] = $file->store('billing/receipts', 'public');
                }
            }
        }

        // Fallback single-file
        if ($request->hasFile('payment_receipt_file')) {
            $paymentReceiptPaths[] = $request->file('payment_receipt_file')->store('billing/receipts', 'public');
        }

        $paymentReceiptPath = $paymentReceiptPaths[0] ?? null;

        $paidItems = $request->input('paid_items', []);

        $payload = [
            'school_class_id' => $classId,
            'class_id' => $classId,
            'nis' => $request->input('nis'),
            'nisn' => $request->input('nisn'),
            'contract_file_path' => $contractFilePath,
            'paid_items' => $paidItems,
            'payment_receipt_path' => $paymentReceiptPath,
            'payment_receipt_paths' => $paymentReceiptPaths,
            'payment_method' => $request->input('payment_method', 'transfer_bank'),
            'payment_notes' => $request->input('payment_notes'),
        ];

        $this->trialOfferService->acceptForContract($offer, $payload);

        return redirect()->back()->with('success', "Calon siswa {$offer->trialClass->student_name} disetujui untuk Kontrak Siswa. Silakan cetak Kontrak Siswa dan unggah kembali setelah ditandatangani pada Step 6.");
    }

    /**
     * Step 6: Unggah Kontrak Siswa yang sudah ditandatangani -> Siswa resmi diterima & masuk Buku Induk Siswa.
     */
    public function uploadStudentContract(UploadTrialStudentContractRequest $request, TrialClassOffer $offer): RedirectResponse
    {
        $request->validated();

        $studentContractPath = $request->file('student_contract_file')->store('trial_class/student_contracts', 'public');
        $classId = $request->input('school_class_id', $offer->target_school_class_id);

        $student = $this->trialOfferService->convertDealToStudent($offer, [
            'school_class_id' => $classId,
            'student_contract_file_path' => $studentContractPath,
            'payment_method' => $offer->pending_payment_method ?? 'transfer_bank',
            'payment_receipt_path' => $offer->payment_receipt_path,
            'payment_notes' => $offer->initial_payment_notes,
            'paid_items' => $offer->verified_paid_items ?? [],
        ], $request->user()?->id);

        return redirect()->back()->with('success', "Kontrak Siswa berhasil diunggah! {$student->name} resmi diterima dan telah masuk ke Buku Induk Siswa.");
    }

    /**
     * Tampilan cetak A4 dokumen Kontrak Siswa resmi (tersedia setelah Step 5 Terima Siswa).
     */
    public function printContract(TrialClassOffer $offer): Response
    {
        $offer->load(['trialClass.targetGradeLevel', 'trialClass.assignedTeacher', 'targetSchoolClass', 'convertedStudent']);

        return Inertia::render('TrialClass/PrintContract', [
            'offer' => $offer,
            'trialClass' => $offer->trialClass,
            'targetClass' => $offer->targetSchoolClass,
            'school' => $this->settingService->all(),
        ]);
    }

    /**
     * Tampilan cetak A4 dokumen Surat Penawaran Biaya resmi.
     */
    public function printOffer(TrialClassOffer $offer): Response
    {
        $offer->load(['trialClass.targetGradeLevel', 'trialClass.assignedTeacher', 'convertedStudent']);

        return Inertia::render('TrialClass/PrintOffer', [
            'offer' => $offer,
            'trialClass' => $offer->trialClass,
            'school' => $this->settingService->all(),
        ]);
    }

    /**
     * Tampilan cetak A4 dokumen Lembar Observasi Trial Class fisik (Habibie School).
     */
    public function printObservation(TrialClass $trialClass): Response
    {
        $trialClass->load([
            'academicYear',
            'targetGradeLevel.branch',
            'assignedTeacher',
            'assignedTeacher2',
        ]);

        $branchId = $trialClass->targetGradeLevel?->school_branch_id;
        $observationAspects = \App\Models\TrialObservationAspect::getOrSeedDefaultAspects($branchId);

        return Inertia::render('TrialClass/PrintObservation', [
            'trialClass' => $trialClass,
            'observationAspects' => $observationAspects,
            'school' => $this->settingService->all(),
        ]);
    }

    /**
     * Tampilan 1 Page terpadu untuk Observasi Guru Pendamping & Diagnostik Siswa.
     */
    public function show(TrialClass $trialClass): Response
    {
        $trialClass->load([
            'academicYear',
            'targetGradeLevel',
            'assignedTeacher',
            'assignedTeacher2',
            'room',
            'latestOffer',
            'diagnostics.subject',
            'diagnostics.topic',
            'diagnostics.currentTopicLevel',
            'diagnostics.recommendedTopicLevel',
            'diagnostics.currentGradeLevel',
            'diagnostics.recommendedGradeLevel',
            'teacherRecommendations.employee.subjects',
            'teacherRecommendations.subject',
        ]);

        $allGradeLevels = GradeLevel::with(['topics.levels'])->orderBy('level_number')->get();
        $allSubjectsWithTopics = \App\Models\Subject::with(['topics.levels'])->orderBy('name')->get();
        $teachers = Employee::where('type', 'guru')->where('is_active', true)->orderBy('name')->get();
        $observationAspects = \App\Models\TrialObservationAspect::getOrSeedDefaultAspects($trialClass->targetGradeLevel?->school_branch_id);

        return Inertia::render('TrialClass/Show', [
            'trialClass' => $trialClass,
            'allGradeLevels' => $allGradeLevels,
            'allSubjectsWithTopics' => $allSubjectsWithTopics,
            'teachers' => $teachers,
            'observationAspects' => $observationAspects,
        ]);
    }

    /**
     * Mengambil daftar master aspek observasi (JSON).
     */
    public function getAspectSettings(Request $request): \Illuminate\Http\JsonResponse
    {
        $branchId = $request->query('branch_id');
        $aspects = \App\Models\TrialObservationAspect::getOrSeedDefaultAspects($branchId ? (int) $branchId : null);

        return response()->json($aspects);
    }

    /**
     * Menyimpan aspek pengamatan perilaku kustom baru.
     */
    public function saveAspectSetting(StoreTrialAspectSettingRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        if (empty($validated['code'])) {
            $validated['code'] = !empty($validated['title'])
                ? \Illuminate\Support\Str::slug($validated['title'], '_')
                : 'aspect_' . time() . '_' . rand(100, 999);
        }

        \App\Models\TrialObservationAspect::create([
            'school_branch_id' => $validated['school_branch_id'] ?? null,
            'section' => 'perilaku_perkembangan',
            'title' => $validated['title'] ?? null,
            'code' => $validated['code'],
            'type' => $validated['type'],
            'options' => $validated['options'] ?? [],
            'has_environment_matrix' => $validated['has_environment_matrix'] ?? true,
            'default_score' => $validated['default_score'] ?? 4,
            'order_index' => $validated['order_index'] ?? ((\App\Models\TrialObservationAspect::max('order_index') ?? 0) + 1),
            'is_active' => true,
        ]);

        return redirect()->back()->with('success', 'Poin aspek pengamatan perilaku berhasil ditambahkan.');
    }

    /**
     * Memperbarui aspek pengamatan perilaku kustom.
     */
    public function updateAspectSetting(UpdateTrialAspectSettingRequest $request, \App\Models\TrialObservationAspect $aspect): RedirectResponse
    {
        $validated = $request->validated();

        $aspect->update($validated);

        return redirect()->back()->with('success', 'Poin aspek pengamatan perilaku berhasil diperbarui.');
    }

    /**
     * Menghapus aspek pengamatan perilaku kustom.
     */
    public function deleteAspectSetting(\App\Models\TrialObservationAspect $aspect): RedirectResponse
    {
        $aspect->delete();

        return redirect()->back()->with('success', 'Poin aspek pengamatan berhasil dihapus.');
    }

    /**
     * Pindai dan ekstrak foto lembar observasi fisik secara otomatis via OCR/AI.
     */
    public function scanObservation(ScanTrialObservationRequest $request, TrialClass $trialClass): \Illuminate\Http\JsonResponse
    {
        if ($trialClass->status === 'selesai') {
            return response()->json([
                'message' => 'Lembar observasi sudah selesai dan dikunci, tidak dapat diubah lagi.',
            ], 422);
        }

        $request->validated();

        $scanService = app(\App\Services\TrialClassObservationScanService::class);
        $extractedData = $scanService->scanAndExtract($request->file('observation_image'), $trialClass);

        // Simpan path dokumen ke trial class
        if (!empty($extractedData['document_path'])) {
            $trialClass->update([
                'observation_document_path' => $extractedData['document_path'],
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Lembar observasi berhasil dipindai dan diekstrak ke formulir digital.',
            'data' => $extractedData,
        ]);
    }

    /**
     * Parsing rekaman suara/transkrip guru menjadi data nilai calistung & catatan terstruktur.
     */
    public function parseVoiceAcademic(ParseTrialVoiceAcademicRequest $request, TrialClass $trialClass): \Illuminate\Http\JsonResponse
    {
        if ($trialClass->status === 'selesai') {
            return response()->json([
                'message' => 'Lembar observasi sudah selesai dan dikunci, tidak dapat diubah lagi.',
            ], 422);
        }

        $request->validated();

        $scanService = app(\App\Services\TrialClassObservationScanService::class);
        $extracted = $scanService->parseAcademicVoice($request->input('transcript'));

        return response()->json([
            'success' => true,
            'message' => 'Transkrip suara berhasil diproses ke formulir akademis.',
            'data' => $extracted,
        ]);
    }

    /**
     * Menyimpan hasil Catatan Observasi Guru & Diagnostik Materi dalam 1 form terpadu.
     */
    public function storeObservationAndDiagnostics(StoreTrialObservationDiagnosticsRequest $request, TrialClass $trialClass): RedirectResponse
    {
        if ($trialClass->status === 'selesai') {
            return redirect()->back()->with('error', 'Lembar observasi sudah selesai dan dikunci, tidak dapat diubah lagi.');
        }

        $validated = $request->validated();

        \Illuminate\Support\Facades\DB::transaction(function () use ($validated, $trialClass) {
            // 1. Simpan Catatan Observasi & Lembar Digital
            $notes = $validated['teacher_notes'] ?? $validated['teacher_feedback_notes'] ?? $trialClass->teacher_feedback_notes;
            $status = $validated['status'] ?? 'selesai';

            $updateData = [
                'teacher_feedback_notes' => $notes,
                'status' => $status,
            ];

            if (array_key_exists('observation_sheet_data', $validated)) {
                $updateData['observation_sheet_data'] = $validated['observation_sheet_data'];
            }

            if (!empty($validated['observation_document_path'])) {
                $updateData['observation_document_path'] = $validated['observation_document_path'];
            }

            $trialClass->update($updateData);

            // 2. Simpan Diagnostik Materi jika ada
            if (!empty($validated['diagnostics'])) {
                app(\App\Services\TrialClassDiagnosticService::class)->recordDiagnostics(
                    $trialClass,
                    $validated['diagnostics']
                );
            }

            // 3. Tetapkan Guru Rekomendasi jika dipilih
            if (!empty($validated['selected_employee_id'])) {
                app(\App\Services\TrialClassDiagnosticService::class)->selectRecommendedTeacher(
                    $trialClass,
                    $validated['selected_employee_id']
                );
            }
        });

        return redirect()->back()->with('success', 'Catatan observasi dan hasil diagnostik akademik berhasil disimpan dalam satu alur terpadu.');
    }
}
