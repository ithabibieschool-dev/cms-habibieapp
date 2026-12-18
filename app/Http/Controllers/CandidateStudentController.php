<?php

namespace App\Http\Controllers;

use App\Models\AdmissionApplication;
use App\Models\GradeLevel;
use App\Models\TrialClass;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Inertia\Inertia;
use Inertia\Response;

class CandidateStudentController extends Controller
{
    /**
     * Menampilkan daftar gabungan seluruh calon siswa (leads dari PPDB Online & Trial Class).
     */
    public function index(Request $request): Response
    {
        $search = $request->query('search');
        $source = $request->query('source', 'all'); // all, ppdb, trial_class
        $gradeLevelId = $request->query('grade_level_id');
        $status = $request->query('status');
        $perPage = 15;
        $page = (int) $request->query('page', 1);

        $candidates = collect();

        // 1. Ambil data dari Jalur PPDB Online
        if ($source === 'all' || $source === 'ppdb') {
            $ppdbQuery = AdmissionApplication::with(['targetGradeLevel', 'batch', 'convertedStudent']);

            if ($search) {
                $ppdbQuery->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('registration_number', 'like', "%{$search}%")
                        ->orWhere('father_name', 'like', "%{$search}%")
                        ->orWhere('mother_name', 'like', "%{$search}%")
                        ->orWhere('guardian_name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('father_phone', 'like', "%{$search}%");
                });
            }

            if ($gradeLevelId) {
                $ppdbQuery->where('target_grade_level_id', $gradeLevelId);
            }

            $ppdbItems = $ppdbQuery->get()->map(function (AdmissionApplication $app) {
                $parentName = $app->father_name ?: ($app->mother_name ?: ($app->guardian_name ?: '-'));
                $parentPhone = $app->phone ?: ($app->father_phone ?: ($app->mother_phone ?: ''));
                $statusInfo = $this->resolvePpdbStatus($app);

                return [
                    'id' => 'ppdb_' . $app->id,
                    'raw_id' => $app->id,
                    'source' => 'ppdb',
                    'source_label' => 'PPDB Online',
                    'registration_number' => $app->registration_number,
                    'student_name' => $app->name,
                    'gender' => $app->gender,
                    'birth_date' => $app->birth_date?->format('Y-m-d'),
                    'target_grade_level_id' => $app->target_grade_level_id,
                    'target_grade_name' => $app->targetGradeLevel?->name ?? 'Belum Ditentukan',
                    'learning_type' => $app->learning_type ?? 'reguler',
                    'parent_name' => $parentName,
                    'parent_phone' => $parentPhone,
                    'parent_email' => $app->email,
                    'status' => $statusInfo['status'],
                    'status_label' => $statusInfo['label'],
                    'status_color' => $statusInfo['color'],
                    'created_at' => $app->created_at->format('Y-m-d H:i'),
                    'created_at_raw' => $app->created_at->timestamp,
                    'detail_url' => route('candidates.show', ['source' => 'ppdb', 'id' => $app->id]),
                ];
            });

            $candidates = $candidates->merge($ppdbItems);
        }

        // 2. Ambil data dari Jalur Trial Class
        if ($source === 'all' || $source === 'trial_class') {
            $trialQuery = TrialClass::with([
                'targetGradeLevel',
                'academicYear',
                'offers.convertedStudent',
                'latestOffer.convertedStudent',
            ]);

            if ($search) {
                $trialQuery->where(function ($q) use ($search) {
                    $q->where('student_name', 'like', "%{$search}%")
                        ->orWhere('registration_number', 'like', "%{$search}%")
                        ->orWhere('parent_name', 'like', "%{$search}%")
                        ->orWhere('parent_phone', 'like', "%{$search}%")
                        ->orWhere('parent_email', 'like', "%{$search}%");
                });
            }

            if ($gradeLevelId) {
                $trialQuery->where('target_grade_level_id', $gradeLevelId);
            }

            $trialItems = $trialQuery->get()->map(function (TrialClass $trial) {
                $statusInfo = $this->resolveTrialStatus($trial);

                return [
                    'id' => 'trial_' . $trial->id,
                    'raw_id' => $trial->id,
                    'source' => 'trial_class',
                    'source_label' => 'Trial Class',
                    'registration_number' => $trial->registration_number,
                    'student_name' => $trial->student_name,
                    'gender' => $trial->gender,
                    'birth_date' => $trial->birth_date?->format('Y-m-d'),
                    'target_grade_level_id' => $trial->target_grade_level_id,
                    'target_grade_name' => $trial->targetGradeLevel?->name ?? 'Belum Ditentukan',
                    'learning_type' => $trial->learning_type ?? 'reguler',
                    'parent_name' => $trial->parent_name,
                    'parent_phone' => $trial->parent_phone,
                    'parent_email' => $trial->parent_email,
                    'status' => $statusInfo['status'],
                    'status_label' => $statusInfo['label'],
                    'status_color' => $statusInfo['color'],
                    'created_at' => $trial->created_at->format('Y-m-d H:i'),
                    'created_at_raw' => $trial->created_at->timestamp,
                    'detail_url' => route('candidates.show', ['source' => 'trial_class', 'id' => $trial->id]),
                ];
            });

            $candidates = $candidates->merge($trialItems);
        }

        // Filter status terpadu jika filter status dipilih
        if ($status) {
            $candidates = $candidates->filter(function ($item) use ($status) {
                return $item['status'] === $status;
            })->values();
        }

        // Urutkan pendaftaran terbaru
        $sortedCandidates = $candidates->sortByDesc('created_at_raw')->values();

        // Pagination manual LengthAwarePaginator
        $total = $sortedCandidates->count();
        $offset = ($page - 1) * $perPage;
        $itemsForCurrentPage = $sortedCandidates->slice($offset, $perPage)->values();

        $paginated = new LengthAwarePaginator(
            $itemsForCurrentPage,
            $total,
            $perPage,
            $page,
            ['path' => route('candidates.index'), 'query' => $request->query()]
        );

        // Hitung statistik keseluruhan calon siswa secara presisi
        $ppdbConvertedCount = AdmissionApplication::whereNotNull('converted_to_student_id')->count();
        $trialConvertedCount = TrialClass::where(function ($q) {
            $q->where('status', 'deal')
              ->orWhereHas('offers', fn ($sub) => $sub->whereNotNull('converted_student_id'));
        })->count();

        $ppdbInProcessCount = AdmissionApplication::whereNull('converted_to_student_id')
            ->whereNotIn('status', ['rejected', 'draft'])
            ->count();

        $trialInProcessCount = TrialClass::whereNotIn('status', ['batal', 'dibatalkan', 'tidak_hadir'])
            ->whereDoesntHave('offers', fn ($sub) => $sub->whereNotNull('converted_student_id'))
            ->where('status', '!=', 'deal')
            ->count();

        $stats = [
            'total_candidates' => AdmissionApplication::count() + TrialClass::count(),
            'total_ppdb' => AdmissionApplication::count(),
            'total_trial' => TrialClass::count(),
            'in_process' => $ppdbInProcessCount + $trialInProcessCount,
            'converted' => $ppdbConvertedCount + $trialConvertedCount,
        ];

        return Inertia::render('Candidates/Index', [
            'candidates' => $paginated,
            'stats' => $stats,
            'gradeLevels' => GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']),
            'filters' => [
                'search' => $search ?? '',
                'source' => $source,
                'grade_level_id' => $gradeLevelId ?? '',
                'status' => $status ?? '',
            ],
        ]);
    }

    /**
     * Menampilkan halaman profil & riwayat step-by-step khusus calon siswa.
     */
    public function show(Request $request, string $source, int $id): Response
    {
        abort_unless(in_array($source, ['ppdb', 'trial_class']), 404, 'Saluran pendaftaran calon siswa tidak valid.');

        if ($source === 'trial_class') {
            return $this->showTrialClassCandidate($id);
        }

        return $this->showPpdbCandidate($id);
    }

    /**
     * Membangun profil dan progress tahapan untuk calon siswa dari jalur Trial Class.
     */
    protected function showTrialClassCandidate(int $id): Response
    {
        $trial = TrialClass::with([
            'targetGradeLevel',
            'academicYear',
            'assignedTeacher.user',
            'assignedTeacher2.user',
            'room',
            'creator',
            'diagnostics.subject',
            'diagnostics.topic',
            'diagnostics.currentTopicLevel',
            'diagnostics.recommendedTopicLevel',
            'teacherRecommendations.employee',
            'offers.creator',
            'offers.convertedStudent.classroom',
            'offers.convertedStudent.gradeLevel',
            'offers.convertedStudent.invoices.cashAccount',
            'offers.convertedStudent.invoices.payments.cashAccount',
        ])->findOrFail($id);

        $latestOffer = $trial->offers->sortByDesc('id')->first();
        $convertedStudent = $latestOffer?->convertedStudent;

        $obsSheet = is_array($trial->observation_sheet_data) ? $trial->observation_sheet_data : [];
        $hasObservation = in_array($trial->status, ['selesai', 'evaluasi', 'penawaran', 'deal'])
            || !empty($trial->teacher_feedback_notes)
            || !empty($obsSheet['aspects'])
            || !empty($obsSheet['summary_academic'])
            || !empty($obsSheet['summary_behavior'])
            || $trial->diagnostics->count() > 0;

        $hasSchedule = !empty($trial->scheduled_date) || !empty($trial->assigned_teacher_id);

        $scouting = [
            'is_scheduled' => $hasSchedule,
            'scheduled_date' => $trial->scheduled_date?->format('d M Y'),
            'scheduled_time' => ($trial->scheduled_time_start && $trial->scheduled_time_end)
                ? substr($trial->scheduled_time_start, 0, 5) . ' - ' . substr($trial->scheduled_time_end, 0, 5) . ' WIB'
                : null,
            'session_type' => $trial->session_type ? ucfirst(str_replace('_', ' ', $trial->session_type)) : null,
            'room_name' => $trial->room?->name,
            'observer_teacher' => $trial->assignedTeacher?->name ?? $trial->assignedTeacher?->user?->name,
            'observer_teacher_2' => $trial->assignedTeacher2?->name ?? $trial->assignedTeacher2?->user?->name,
            'is_observed' => $hasObservation,
            'observation_score' => $trial->observation_score,
            'recommendation_label' => $hasObservation
                ? ($trial->recommendation === 'recommended' ? 'Direkomendasikan Masuk' : ($trial->recommendation ?: 'Selesai Diobservasi'))
                : null,
            'teacher_feedback_notes' => $trial->teacher_feedback_notes,
            'summary_interests' => $obsSheet['summary_interests'] ?? $trial->child_interests_notes ?? null,
            'summary_academic' => $obsSheet['summary_academic'] ?? null,
            'summary_behavior' => $obsSheet['summary_behavior'] ?? null,
            'school_status' => $obsSheet['school_status'] ?? null,
            'shadow_teacher' => !empty($obsSheet['shadow_teacher']),
            'aspects' => $obsSheet['aspects'] ?? [],
            'diagnostics' => $trial->diagnostics->map(fn ($d) => [
                'id' => $d->id,
                'subject_name' => $d->subject?->name ?? 'Mata Pelajaran',
                'topic_name' => $d->topic?->name ?? '-',
                'current_level' => $d->currentTopicLevel?->name ?? '-',
                'recommended_level' => $d->recommendedTopicLevel?->name ?? '-',
                'diagnostic_score' => $d->diagnostic_score,
                'observer_notes' => $d->observer_notes,
            ])->values()->toArray(),
            'teacher_recommendations' => $trial->teacherRecommendations->map(fn ($r) => [
                'id' => $r->id,
                'teacher_name' => $r->employee?->name ?? 'Guru',
                'match_score' => $r->match_score,
                'match_reasons' => $r->match_reasons ?? [],
                'is_selected' => (bool) $r->is_selected,
            ])->values()->toArray(),
            'observation_form_url' => route('trial-classes.show', $trial->id),
            'observation_print_url' => route('trial-classes.print-observation', $trial->id),
        ];

        // Invoices yang terbentuk bila sudah deal & terkonversi
        $invoices = $convertedStudent
            ? $convertedStudent->invoices->map(function ($inv) {
                return [
                    'id' => $inv->id,
                    'invoice_number' => $inv->invoice_number,
                    'title' => $inv->title,
                    'period' => $inv->period,
                    'due_date' => $inv->due_date?->format('d M Y'),
                    'total_amount' => (float) $inv->total_amount,
                    'paid_amount' => (float) $inv->paid_amount,
                    'status' => $inv->status,
                    'status_label' => ucfirst($inv->status),
                    'payments' => $inv->payments->map(fn ($p) => [
                        'payment_number' => $p->payment_number,
                        'payment_date' => $p->payment_date?->format('d M Y'),
                        'amount' => (float) $p->amount,
                        'payment_method' => $p->payment_method,
                        'cash_account' => $p->cashAccount?->name ?? $inv->cashAccount?->name ?? 'Kas Utama',
                    ]),
                ];
            })
            : [];

        $statusInfo = $this->resolveTrialStatus($trial);

        // 1. Data Profil Terpadu Calon Siswa
        $profile = [
            'id' => 'trial_' . $trial->id,
            'raw_id' => $trial->id,
            'source' => 'trial_class',
            'source_label' => 'Trial Class & Observasi',
            'registration_number' => $trial->registration_number,
            'student_name' => $trial->student_name,
            'gender' => $trial->gender,
            'gender_label' => $trial->gender === 'L' ? 'Laki-laki' : 'Perempuan',
            'birth_date' => $trial->birth_date?->format('Y-m-d'),
            'birth_date_formatted' => $trial->birth_date?->format('d F Y'),
            'age_string' => $trial->birth_date ? $trial->birth_date->diff(now())->format('%y tahun %m bulan') : null,
            'target_grade_level_id' => $trial->target_grade_level_id,
            'target_grade_name' => $trial->targetGradeLevel?->name ?? 'Belum Ditentukan',
            'academic_year_name' => $trial->academicYear?->name ?? 'Tahun Ajaran Aktif',
            'learning_type' => $trial->learning_type ?? 'reguler',
            'status' => $statusInfo['status'],
            'status_label' => $statusInfo['label'],
            'status_color' => $statusInfo['color'],
            'created_at' => $trial->created_at->format('d M Y H:i'),
            'parent_name' => $trial->parent_name,
            'parent_phone' => $trial->parent_phone,
            'parent_email' => $trial->parent_email,
            'child_interests_notes' => $trial->child_interests_notes,
            'is_converted' => !is_null($convertedStudent),
            'converted_student' => $convertedStudent ? [
                'id' => $convertedStudent->id,
                'name' => $convertedStudent->name,
                'nis' => $convertedStudent->nis,
                'nisn' => $convertedStudent->nisn,
                'classroom_name' => $convertedStudent->classroom?->name ?? 'Belum Ada Rombel',
                'status' => $convertedStudent->status,
            ] : null,
            'pipeline_url' => route('trial-classes.index', ['search' => $trial->student_name]),
            'scouting' => $scouting,
        ];

        // 2. Susun Stepper Tahapan Riwayat (Progress Tracker)
        $steps = [];

        // Step 1: Pendaftaran Masuk
        $steps[] = [
            'id' => 'step_registration',
            'number' => 1,
            'title' => 'Pendaftaran Trial Class',
            'subtitle' => 'Data awal calon siswa & preferensi belajar',
            'status' => 'completed',
            'date' => $trial->created_at->format('d M Y H:i'),
            'badge' => 'Selesai Terdaftar',
            'badge_color' => 'emerald',
            'summary' => 'Pendaftaran berhasil diterima via ' . ($trial->creator ? 'Staf/Admin (' . $trial->creator->name . ')' : 'Formulir Publik Trial Class') . '.',
            'details' => [
                ['label' => 'No Registrasi', 'value' => $trial->registration_number],
                ['label' => 'Jenjang Dituju', 'value' => $profile['target_grade_name']],
                ['label' => 'Tipe Pembelajaran', 'value' => ucfirst($profile['learning_type'])],
                ['label' => 'Nama Orang Tua / Kontak', 'value' => "{$trial->parent_name} ({$trial->parent_phone})"],
                ['label' => 'Catatan Minat & Bakat', 'value' => $trial->child_interests_notes ?: 'Tidak ada catatan khusus'],
            ],
        ];

        // Step 2: Penjadwalan & Sesi Trial
        $step2Status = match ($trial->status) {
            'pendaftaran' => 'upcoming',
            'dijadwalkan' => 'current',
            default => 'completed',
        };
        $step2Badge = match ($step2Status) {
            'completed' => 'Selesai Observasi',
            'current' => 'Jadwal Siap',
            default => 'Menunggu Penjadwalan',
        };
        $step2BadgeColor = match ($step2Status) {
            'completed' => 'emerald',
            'current' => 'blue',
            default => 'slate',
        };
        $steps[] = [
            'id' => 'step_observation',
            'number' => 2,
            'title' => 'Sesi Observasi / Trial Class',
            'subtitle' => 'Pengamatan interaksi dan adaptasi di lingkungan kelas',
            'status' => $step2Status,
            'date' => $trial->scheduled_date?->format('d M Y'),
            'badge' => $step2Badge,
            'badge_color' => $step2BadgeColor,
            'summary' => $trial->scheduled_date
                ? "Sesi observasi dijadwalkan pada {$trial->scheduled_date->format('d M Y')}" . ($trial->scheduled_time_start ? " ({$trial->scheduled_time_start} - {$trial->scheduled_time_end} WIB)" : "")
                : 'Jadwal observasi dan guru pendamping belum ditentukan.',
            'details' => [
                ['label' => 'Tanggal Observasi', 'value' => $trial->scheduled_date?->format('d F Y') ?? 'Belum dijadwalkan'],
                ['label' => 'Waktu Pelaksanaan', 'value' => ($trial->scheduled_time_start && $trial->scheduled_time_end) ? "{$trial->scheduled_time_start} - {$trial->scheduled_time_end} WIB" : '-'],
                ['label' => 'Ruangan Kelas', 'value' => $trial->room?->name ?? 'Belum ditentukan'],
                ['label' => 'Guru Pengamat Utama', 'value' => $trial->assignedTeacher?->user?->name ?? 'Belum ditentukan'],
                ['label' => 'Guru Pengamat Kedua', 'value' => $trial->assignedTeacher2?->user?->name ?? '-'],
                ['label' => 'Format Sesi', 'value' => ucfirst($trial->session_type ?? 'reguler')],
                ['label' => 'Catatan Lokasi', 'value' => $trial->location_notes ?: '-'],
            ],
        ];

        // Step 3: Evaluasi Hasil Observasi Guru
        $hasFeedback = !empty($trial->teacher_feedback_notes);
        $step3Status = match (true) {
            in_array($trial->status, ['penawaran', 'deal']) || $hasFeedback => 'completed',
            $trial->status === 'evaluasi' => 'current',
            default => 'upcoming',
        };
        $step3Badge = match ($step3Status) {
            'completed' => 'Evaluasi Selesai',
            'current' => 'Proses Evaluasi',
            default => 'Menunggu Observasi Selesai',
        };
        $step3BadgeColor = match ($step3Status) {
            'completed' => 'emerald',
            'current' => 'amber',
            default => 'slate',
        };
        $steps[] = [
            'id' => 'step_evaluation',
            'number' => 3,
            'title' => 'Evaluasi Guru & Hasil Observasi',
            'subtitle' => 'Penilaian kematangan kognitif, sosial, dan kemandirian anak',
            'status' => $step3Status,
            'date' => null,
            'badge' => $step3Badge,
            'badge_color' => $step3BadgeColor,
            'summary' => $hasFeedback
                ? 'Guru telah menyusun lembar evaluasi dan rekomendasi belajar untuk calon siswa.'
                : 'Menunggu guru pengamat menyelesaikan pengisian formulir evaluasi observasi.',
            'details' => [
                ['label' => 'Catatan Observasi Guru', 'value' => $trial->teacher_feedback_notes ?: 'Belum ada catatan evaluasi'],
                ['label' => 'Rekomendasi Kesiapan', 'value' => $trial->recommendation === 'recommended' ? 'Sangat Direkomendasikan Masuk' : ($trial->recommendation ?: 'Belum ditentukan')],
            ],
        ];

        // Step 4: Surat Penawaran Biaya & Negosiasi
        $step4Status = match (true) {
            $trial->status === 'deal' || ($latestOffer && in_array($latestOffer->negotiation_status, ['verifikasi_pembayaran', 'deal_disetujui'])) => 'completed',
            $trial->status === 'penawaran' || !is_null($latestOffer) => 'current',
            default => 'upcoming',
        };
        $step4Badge = match ($step4Status) {
            'completed' => 'Penawaran Disepakati',
            'current' => 'Sedang Negosiasi',
            default => 'Belum Diterbitkan',
        };
        $step4BadgeColor = match ($step4Status) {
            'completed' => 'emerald',
            'current' => 'violet',
            default => 'slate',
        };
        $steps[] = [
            'id' => 'step_offer',
            'number' => 4,
            'title' => 'Penawaran Biaya & Negosiasi',
            'subtitle' => 'Surat penawaran biaya pendidikan, skema cicilan, dan diskon',
            'status' => $step4Status,
            'date' => $latestOffer?->issue_date?->format('d M Y'),
            'badge' => $step4Badge,
            'badge_color' => $step4BadgeColor,
            'summary' => $latestOffer
                ? "Surat penawaran resmi no. {$latestOffer->offer_number} diterbitkan pada {$latestOffer->issue_date?->format('d M Y')}."
                : 'Belum ada surat penawaran biaya yang diterbitkan untuk calon siswa ini.',
            'offer_data' => $latestOffer ? [
                'id' => $latestOffer->id,
                'offer_number' => $latestOffer->offer_number,
                'issue_date' => $latestOffer->issue_date?->format('d M Y'),
                'valid_until' => $latestOffer->valid_until?->format('d M Y'),
                'standard_entrance_fee' => $latestOffer->standard_entrance_fee,
                'negotiated_entrance_fee' => $latestOffer->negotiated_entrance_fee,
                'standard_monthly_spp' => $latestOffer->standard_monthly_spp,
                'negotiated_monthly_spp' => $latestOffer->negotiated_monthly_spp,
                'standard_uniform_book_fee' => $latestOffer->standard_uniform_book_fee,
                'discount_amount' => $latestOffer->discount_amount,
                'discount_notes' => $latestOffer->discount_notes,
                'payment_scheme' => $latestOffer->payment_scheme,
                'installment_count' => $latestOffer->installment_count,
                'down_payment' => $latestOffer->down_payment,
                'installment_details' => $latestOffer->installment_details,
                'custom_fee_items' => $latestOffer->custom_fee_items,
                'print_url' => route('trial-classes.offers.print', $latestOffer->id),
            ] : null,
            'details' => $latestOffer ? array_filter([
                ['label' => 'No Penawaran', 'value' => $latestOffer->offer_number],
                ['label' => 'Masa Berlaku', 'value' => $latestOffer->valid_until?->format('d M Y') ?? '-'],
                ['label' => 'Uang Pangkal Negosiasi', 'value' => 'Rp ' . number_format($latestOffer->negotiated_entrance_fee, 0, ',', '.')],
                ['label' => 'SPP Bulanan Negosiasi', 'value' => 'Rp ' . number_format($latestOffer->negotiated_monthly_spp, 0, ',', '.')],
                $latestOffer->down_payment > 0 ? ['label' => 'Uang Muka (DP)', 'value' => 'Rp ' . number_format($latestOffer->down_payment, 0, ',', '.')] : null,
                ['label' => 'Seragam & Modul Buku', 'value' => 'Rp ' . number_format($latestOffer->standard_uniform_book_fee, 0, ',', '.')],
                ['label' => 'Skema Pembayaran', 'value' => strtoupper($latestOffer->payment_scheme) . ($latestOffer->installment_count > 1 ? " ({$latestOffer->installment_count}x Termin Cicilan)" : ' Lunas')],
            ]) : [],
        ];

        // Step 5: Verifikasi Pembayaran (Step Baru)
        $paymentStatus = $latestOffer?->payment_verification_status ?? 'belum_bayar';
        $hasReceipts = $latestOffer && count($latestOffer->payment_receipt_urls) > 0;
        $step5Status = match (true) {
            $paymentStatus === 'lunas' || $trial->status === 'deal' => 'completed',
            $latestOffer && ($latestOffer->negotiation_status === 'verifikasi_pembayaran' || $latestOffer->negotiation_status === 'deal_disetujui' || $paymentStatus === 'sebagian_lunas' || $hasReceipts) => 'current',
            default => 'upcoming',
        };
        $step5Badge = match (true) {
            $paymentStatus === 'lunas' => 'Lunas Terverifikasi',
            $paymentStatus === 'sebagian_lunas' => 'Sebagian Lunas',
            $hasReceipts => 'Bukti Transfer Terlampir',
            $step5Status === 'current' => 'Menunggu Pembayaran',
            default => 'Belum Masuk Pembayaran',
        };
        $step5BadgeColor = match (true) {
            $paymentStatus === 'lunas' => 'emerald',
            $paymentStatus === 'sebagian_lunas' => 'blue',
            $hasReceipts => 'amber',
            default => 'slate',
        };
        $payableItemsList = $latestOffer ? $latestOffer->payable_items : [];
        $totalPayable = array_reduce($payableItemsList, fn($carry, $it) => $carry + ($it['amount'] ?? 0), 0);
        $totalPaid = array_reduce($payableItemsList, fn($carry, $it) => $carry + (!empty($it['is_paid']) ? ($it['amount'] ?? 0) : 0), 0);

        $steps[] = [
            'id' => 'step_payment_verification',
            'number' => 5,
            'title' => 'Verifikasi Pembayaran',
            'subtitle' => 'Pemeriksaan status pelunasan item pembayaran dan berkas bukti transfer',
            'status' => $step5Status,
            'date' => $latestOffer?->payment_verified_at?->format('d M Y H:i'),
            'badge' => $step5Badge,
            'badge_color' => $step5BadgeColor,
            'summary' => match (true) {
                $paymentStatus === 'lunas' => 'Seluruh komponen pembayaran awal telah diverifikasi LUNAS oleh bagian keuangan.',
                $paymentStatus === 'sebagian_lunas' => "Pembayaran terverifikasi sebagian (Rp " . number_format($totalPaid, 0, ',', '.') . " dari Rp " . number_format($totalPayable, 0, ',', '.') . ").",
                $hasReceipts => "Bukti transfer telah diunggah oleh wali murid, menunggu verifikasi bagian keuangan.",
                default => 'Menunggu pembayaran dan upload bukti transfer dari orang tua / wali murid.',
            },
            'payment_data' => $latestOffer ? [
                'verification_status' => $paymentStatus,
                'verified_at' => $latestOffer->payment_verified_at?->format('d M Y H:i'),
                'total_payable' => $totalPayable,
                'total_paid' => $totalPaid,
                'remaining' => max(0, $totalPayable - $totalPaid),
                'items' => $payableItemsList,
                'payment_receipt_urls' => $latestOffer->payment_receipt_urls,
                'notes' => $latestOffer->initial_payment_notes,
            ] : null,
            'details' => $latestOffer ? [
                ['label' => 'Status Pelunasan', 'value' => ucfirst(str_replace('_', ' ', $paymentStatus))],
                ['label' => 'Total Tagihan', 'value' => 'Rp ' . number_format($totalPayable, 0, ',', '.')],
                ['label' => 'Total Terverifikasi Lunas', 'value' => 'Rp ' . number_format($totalPaid, 0, ',', '.')],
                ['label' => 'Sisa Belum Dibayar', 'value' => 'Rp ' . number_format(max(0, $totalPayable - $totalPaid), 0, ',', '.')],
                ['label' => 'Berkas Bukti Transfer', 'value' => count($latestOffer->payment_receipt_urls) . ' berkas bukti transfer terlampir'],
                ['label' => 'Catatan Verifikasi', 'value' => $latestOffer->initial_payment_notes ?: '-'],
            ] : [],
        ];

        // Step 6: Kesepakatan, Kontrak & Akad (Deal)
        $isDeal = $trial->status === 'deal' || ($latestOffer && $latestOffer->negotiation_status === 'deal_disetujui');
        $steps[] = [
            'id' => 'step_deal',
            'number' => 6,
            'title' => 'Akad Kesepakatan & Surat Kontrak (Deal)',
            'subtitle' => 'Upload surat kontrak bermeterai dan konfirmasi resmi calon siswa',
            'status' => $isDeal ? 'completed' : 'upcoming',
            'date' => $latestOffer?->deal_date?->format('d M Y'),
            'badge' => $isDeal ? 'Deal Tercapai' : 'Menunggu Konfirmasi',
            'badge_color' => $isDeal ? 'emerald' : 'slate',
            'summary' => $isDeal
                ? 'Calon siswa telah deal! Surat kontrak pendidikan terarsipkan dan siap ditempatkan ke kelas.'
                : 'Menunggu kesepakatan final orang tua dan pengunggahan berkas kontrak bermeterai.',
            'deal_data' => $isDeal && $latestOffer ? [
                'deal_date' => $latestOffer->deal_date?->format('d M Y'),
                'contract_file_url' => $latestOffer->contract_file_url,
                'contract_file_name' => $latestOffer->contract_file_path ? basename($latestOffer->contract_file_path) : 'Surat_Kontrak.pdf',
                'contract_signed_at' => $latestOffer->contract_signed_at?->format('d M Y H:i'),
                'payment_receipt_urls' => $latestOffer->payment_receipt_urls,
                'initial_payment_notes' => $latestOffer->initial_payment_notes,
            ] : null,
            'details' => $isDeal && $latestOffer ? [
                ['label' => 'Tanggal Deal', 'value' => $latestOffer->deal_date?->format('d M Y') ?? '-'],
                ['label' => 'Surat Kontrak', 'value' => $latestOffer->contract_file_url ? 'Sudah Diunggah & Diarsipkan' : 'Belum Diunggah'],
                ['label' => 'Catatan Tambahan', 'value' => $latestOffer->initial_payment_notes ?: '-'],
            ] : [],
        ];

        // Step 7: Buku Induk Siswa (Siswa Resmi)
        $steps[] = [
            'id' => 'step_converted',
            'number' => 7,
            'title' => 'Buku Induk Siswa (SIS)',
            'subtitle' => 'Penempatan rombongan belajar dan aktivasi akun siswa resmi',
            'status' => $convertedStudent ? 'completed' : 'upcoming',
            'date' => $convertedStudent?->created_at?->format('d M Y'),
            'badge' => $convertedStudent ? 'Siswa Aktif' : 'Belum Dikonversi',
            'badge_color' => $convertedStudent ? 'indigo' : 'slate',
            'summary' => $convertedStudent
                ? "Telah resmi terdaftar sebagai Siswa Aktif di kelas {$convertedStudent->classroom?->name}."
                : 'Belum dikonversi ke Buku Induk Siswa.',
            'details' => $convertedStudent ? [
                ['label' => 'Nama Resmi', 'value' => $convertedStudent->name],
                ['label' => 'NIS', 'value' => $convertedStudent->nis ?? '-'],
                ['label' => 'NISN', 'value' => $convertedStudent->nisn ?? '-'],
                ['label' => 'Rombongan Belajar', 'value' => $convertedStudent->classroom?->name ?? 'Belum Ditentukan'],
                ['label' => 'Status Siswa', 'value' => ucfirst($convertedStudent->status)],
            ] : [],
        ];

        return Inertia::render('Candidates/Show', [
            'profile' => $profile,
            'steps' => $steps,
            'invoices' => $invoices,
            'documents' => [], // Trial class biasanya berfokus pada kontrak & bukti bayar
        ]);
    }

    /**
     * Membangun profil dan progress tahapan untuk calon siswa dari jalur PPDB Online.
     */
    protected function showPpdbCandidate(int $id): Response
    {
        $app = AdmissionApplication::with([
            'batch.academicYear',
            'gradeLevel',
            'reviewer',
            'convertedStudent.classroom',
            'convertedStudent.gradeLevel',
            'convertedStudent.invoices.cashAccount',
            'convertedStudent.invoices.payments.cashAccount',
        ])->findOrFail($id);

        $convertedStudent = $app->convertedStudent;

        $invoices = $convertedStudent
            ? $convertedStudent->invoices->map(function ($inv) {
                return [
                    'id' => $inv->id,
                    'invoice_number' => $inv->invoice_number,
                    'title' => $inv->title,
                    'period' => $inv->period,
                    'due_date' => $inv->due_date?->format('d M Y'),
                    'total_amount' => (float) $inv->total_amount,
                    'paid_amount' => (float) $inv->paid_amount,
                    'status' => $inv->status,
                    'status_label' => ucfirst($inv->status),
                    'payments' => $inv->payments->map(fn ($p) => [
                        'payment_number' => $p->payment_number,
                        'payment_date' => $p->payment_date?->format('d M Y'),
                        'amount' => (float) $p->amount,
                        'payment_method' => $p->payment_method,
                        'cash_account' => $p->cashAccount?->name ?? $inv->cashAccount?->name ?? 'Kas Utama',
                    ]),
                ];
            })
            : [];

        // Normalisasi dokumen-dokumen yang diunggah
        $documents = [];
        if (!empty($app->documents) && is_array($app->documents)) {
            foreach ($app->documents as $key => $doc) {
                if (is_array($doc)) {
                    $documents[] = [
                        'name' => $doc['name'] ?? ucfirst(str_replace('_', ' ', $key)),
                        'path' => $doc['path'] ?? '',
                        'url' => !empty($doc['path']) ? asset('storage/' . $doc['path']) : null,
                    ];
                } elseif (is_string($doc)) {
                    $documents[] = [
                        'name' => ucfirst(str_replace('_', ' ', $key)),
                        'path' => $doc,
                        'url' => asset('storage/' . $doc),
                    ];
                }
            }
        }

        $parentName = $app->father_name ?: ($app->mother_name ?: ($app->guardian_name ?: '-'));
        $parentPhone = $app->phone ?: ($app->father_phone ?: ($app->mother_phone ?: ''));

        $statusInfo = $this->resolvePpdbStatus($app);

        $hasVerification = in_array($app->status, ['verified', 'assessed', 'passed', 'accepted', 'enrolled']) || !is_null($app->reviewer_id);
        $hasObservation = !is_null($app->assessment_score) || in_array($app->status, ['assessed', 'passed', 'accepted', 'enrolled']);

        $scouting = [
            'is_scheduled' => $hasVerification,
            'scheduled_date' => $hasVerification ? $app->updated_at?->format('d M Y') : null,
            'scheduled_time' => null,
            'session_type' => 'Seleksi & Asesmen PPDB',
            'room_name' => null,
            'observer_teacher' => $app->reviewer?->name,
            'observer_teacher_2' => null,
            'is_observed' => $hasObservation,
            'observation_score' => $app->assessment_score !== null ? (float) $app->assessment_score : null,
            'recommendation_label' => $hasObservation
                ? (in_array($app->status, ['passed', 'accepted', 'enrolled']) ? 'Lulus Seleksi PPDB' : 'Selesai Asesmen')
                : null,
            'teacher_feedback_notes' => $app->review_notes,
            'summary_interests' => null,
            'summary_academic' => $app->assessment_score !== null ? "Skor Asesmen PPDB: {$app->assessment_score}/100" : null,
            'summary_behavior' => $app->review_notes,
            'school_status' => $app->previous_school,
            'shadow_teacher' => false,
            'aspects' => [],
            'diagnostics' => [],
            'teacher_recommendations' => [],
            'observation_form_url' => route('admissions.index', ['search' => $app->registration_number]),
            'observation_print_url' => null,
        ];

        $profile = [
            'id' => 'ppdb_' . $app->id,
            'raw_id' => $app->id,
            'source' => 'ppdb',
            'source_label' => 'PPDB Online',
            'registration_number' => $app->registration_number,
            'student_name' => $app->name,
            'gender' => $app->gender,
            'gender_label' => $app->gender === 'L' ? 'Laki-laki' : 'Perempuan',
            'birth_date' => $app->birth_date?->format('Y-m-d'),
            'birth_date_formatted' => $app->birth_date?->format('d F Y'),
            'birth_place' => $app->birth_place,
            'age_string' => $app->birth_date ? $app->birth_date->diff(now())->format('%y tahun %m bulan') : null,
            'nisn' => $app->nisn,
            'nik' => $app->nik,
            'religion' => $app->religion,
            'blood_type' => $app->blood_type,
            'address' => $app->address,
            'previous_school' => $app->previous_school,
            'target_grade_level_id' => $app->target_grade_level_id,
            'target_grade_name' => $app->gradeLevel?->name ?? 'Belum Ditentukan',
            'academic_year_name' => $app->batch?->academicYear?->name ?? 'Tahun Ajaran Aktif',
            'batch_name' => $app->batch?->name ?? 'Gelombang Reguler',
            'learning_type' => $app->learning_type ?? 'reguler',
            'status' => $statusInfo['status'],
            'status_label' => $statusInfo['label'],
            'status_color' => $statusInfo['color'],
            'created_at' => $app->created_at->format('d M Y H:i'),
            'parent_name' => $parentName,
            'parent_phone' => $parentPhone,
            'parent_email' => $app->email,
            'father' => [
                'name' => $app->father_name,
                'phone' => $app->father_phone,
                'occupation' => $app->father_occupation,
            ],
            'mother' => [
                'name' => $app->mother_name,
                'phone' => $app->mother_phone,
                'occupation' => $app->mother_occupation,
            ],
            'guardian' => [
                'name' => $app->guardian_name,
                'phone' => $app->guardian_phone,
            ],
            'is_converted' => !is_null($convertedStudent),
            'converted_student' => $convertedStudent ? [
                'id' => $convertedStudent->id,
                'name' => $convertedStudent->name,
                'nis' => $convertedStudent->nis,
                'nisn' => $convertedStudent->nisn,
                'classroom_name' => $convertedStudent->classroom?->name ?? 'Belum Ada Rombel',
                'status' => $convertedStudent->status,
            ] : null,
            'pipeline_url' => route('admissions.index', ['search' => $app->registration_number]),
            'scouting' => $scouting,
        ];

        // Susun Stepper Tahapan Riwayat PPDB
        $steps = [];

        // Step 1: Formulir & Pengisian Dokumen
        $steps[] = [
            'id' => 'step_registration',
            'number' => 1,
            'title' => 'Formulir Pendaftaran & Berkas',
            'subtitle' => 'Biodata lengkap calon siswa & data orang tua',
            'status' => 'completed',
            'date' => $app->created_at->format('d M Y H:i'),
            'badge' => 'Selesai Terkirim',
            'badge_color' => 'emerald',
            'summary' => "Formulir pendaftaran berhasil diunggah pada gelombang {$profile['batch_name']}.",
            'details' => [
                ['label' => 'No Registrasi', 'value' => $app->registration_number],
                ['label' => 'Jenjang Dituju', 'value' => $profile['target_grade_name']],
                ['label' => 'Asal Sekolah', 'value' => $app->previous_school ?: '-'],
                ['label' => 'Jumlah Dokumen Terunggah', 'value' => count($documents) . ' berkas'],
            ],
        ];

        // Step 2: Verifikasi Berkas Admisi
        $step2Status = match (true) {
            in_array($app->status, ['verified', 'passed', 'enrolled']) => 'completed',
            in_array($app->status, ['submitted', 'under_review']) => 'current',
            $app->status === 'rejected' => 'rejected',
            default => 'upcoming',
        };
        $step2Badge = match ($step2Status) {
            'completed' => 'Terverifikasi Lengkap',
            'current' => 'Sedang Diverifikasi',
            'rejected' => 'Berkas Ditolak',
            default => 'Menunggu',
        };
        $step2BadgeColor = match ($step2Status) {
            'completed' => 'emerald',
            'current' => 'amber',
            'rejected' => 'rose',
            default => 'slate',
        };
        $steps[] = [
            'id' => 'step_verification',
            'number' => 2,
            'title' => 'Verifikasi Berkas & Persyaratan',
            'subtitle' => 'Pemeriksaan keabsahan dokumen oleh panitia SPMB',
            'status' => $step2Status,
            'date' => null,
            'badge' => $step2Badge,
            'badge_color' => $step2BadgeColor,
            'summary' => $app->reviewer
                ? "Ditinjau oleh staf panitia: {$app->reviewer->name}."
                : 'Menunggu proses verifikasi dan validasi berkas.',
            'details' => [
                ['label' => 'Staf Peninjau', 'value' => $app->reviewer?->name ?? 'Belum ditugaskan'],
                ['label' => 'Catatan Peninjauan', 'value' => $app->review_notes ?: 'Belum ada catatan khusus'],
            ],
        ];

        // Step 3: Asesmen Kematangan / Tes Masuk
        $hasScore = !is_null($app->assessment_score);
        $step3Status = match (true) {
            $hasScore || in_array($app->status, ['passed', 'enrolled']) => 'completed',
            $app->status === 'verified' => 'current',
            default => 'upcoming',
        };
        $steps[] = [
            'id' => 'step_assessment',
            'number' => 3,
            'title' => 'Asesmen / Tes Masuk & Wawancara',
            'subtitle' => 'Uji kematangan belajar dan wawancara orang tua',
            'status' => $step3Status,
            'date' => null,
            'badge' => $hasScore ? 'Selesai Dinilai' : ($step3Status === 'current' ? 'Siap Diuji' : 'Menunggu'),
            'badge_color' => $hasScore ? 'emerald' : 'slate',
            'summary' => $hasScore
                ? "Nilai asesmen: {$app->assessment_score} / 100."
                : 'Menunggu pelaksanaan jadwal asesmen atau wawancara.',
            'details' => [
                ['label' => 'Skor Asesmen', 'value' => $hasScore ? number_format($app->assessment_score, 1) : 'Belum diisi'],
            ],
        ];

        // Step 4: Hasil Kelulusan & Seleksi
        $step4Status = match (true) {
            in_array($app->status, ['passed', 'enrolled']) => 'completed',
            $app->status === 'rejected' => 'rejected',
            default => 'upcoming',
        };
        $steps[] = [
            'id' => 'step_admission_result',
            'number' => 4,
            'title' => 'Pengumuman Hasil Seleksi PPDB',
            'subtitle' => 'Surat keputusan penerimaan siswa baru',
            'status' => $step4Status,
            'date' => null,
            'badge' => in_array($app->status, ['passed', 'enrolled']) ? 'Lulus Seleksi' : ($app->status === 'rejected' ? 'Ditolak' : 'Dalam Proses'),
            'badge_color' => in_array($app->status, ['passed', 'enrolled']) ? 'emerald' : ($app->status === 'rejected' ? 'rose' : 'slate'),
            'summary' => in_array($app->status, ['passed', 'enrolled'])
                ? 'Selamat! Calon siswa dinyatakan Lulus Seleksi dan diterima sebagai siswa baru.'
                : ($app->status === 'rejected' ? 'Mohon maaf, calon siswa belum memenuhi kriteria penerimaan.' : 'Hasil keputusan seleksi belum diumumkan.'),
            'details' => [
                ['label' => 'Status Seleksi', 'value' => $this->getPpdbStatusLabel($app->status)],
            ],
        ];

        // Step 5: Daftar Ulang & Administrasi Keuangan
        $isEnrolled = $app->status === 'enrolled' || !is_null($convertedStudent);
        $steps[] = [
            'id' => 'step_enrollment_finance',
            'number' => 5,
            'title' => 'Daftar Ulang & Administrasi Biaya',
            'subtitle' => 'Konfirmasi komitmen masuk dan pelunasan biaya pangkal/seragam',
            'status' => $isEnrolled ? 'completed' : ($app->status === 'passed' ? 'current' : 'upcoming'),
            'date' => null,
            'badge' => $isEnrolled ? 'Selesai Daftar Ulang' : ($app->status === 'passed' ? 'Menunggu Pembayaran' : 'Menunggu'),
            'badge_color' => $isEnrolled ? 'emerald' : 'slate',
            'summary' => $isEnrolled
                ? 'Daftar ulang telah selesai dilakukan.'
                : 'Menunggu penyelesaian administrasi daftar ulang dan biaya sekolah.',
            'details' => [
                ['label' => 'Status Daftar Ulang', 'value' => $isEnrolled ? 'Lunas / Selesai' : 'Belum Selesai'],
            ],
        ];

        // Step 6: Buku Induk Siswa (SIS)
        $steps[] = [
            'id' => 'step_converted',
            'number' => 6,
            'title' => 'Buku Induk Siswa (SIS)',
            'subtitle' => 'Aktivasi status siswa resmi di sistem akademik',
            'status' => $convertedStudent ? 'completed' : 'upcoming',
            'date' => $convertedStudent?->created_at?->format('d M Y'),
            'badge' => $convertedStudent ? 'Siswa Aktif' : 'Belum Dikonversi',
            'badge_color' => $convertedStudent ? 'indigo' : 'slate',
            'summary' => $convertedStudent
                ? "Telah resmi terdaftar sebagai Siswa Aktif di kelas {$convertedStudent->classroom?->name}."
                : 'Menunggu konversi resmi ke Buku Induk Siswa.',
            'details' => $convertedStudent ? [
                ['label' => 'Nama Resmi', 'value' => $convertedStudent->name],
                ['label' => 'NIS', 'value' => $convertedStudent->nis ?? '-'],
                ['label' => 'NISN', 'value' => $convertedStudent->nisn ?? '-'],
                ['label' => 'Rombongan Belajar', 'value' => $convertedStudent->classroom?->name ?? 'Belum Ditentukan'],
                ['label' => 'Status Siswa', 'value' => ucfirst($convertedStudent->status)],
            ] : [],
        ];

        return Inertia::render('Candidates/Show', [
            'profile' => $profile,
            'steps' => $steps,
            'invoices' => $invoices,
            'documents' => $documents,
        ]);
    }

    /**
     * Menentukan status terpadu, label, dan warna untuk calon siswa Jalur PPDB Online.
     */
    public function resolvePpdbStatus(AdmissionApplication $app): array
    {
        if (!empty($app->converted_to_student_id) || $app->status === 'enrolled') {
            return [
                'status' => 'converted',
                'label' => 'Siswa Resmi (Terdaftar)',
                'color' => 'emerald',
            ];
        }

        return match ($app->status) {
            'accepted', 'passed' => [
                'status' => 'accepted',
                'label' => 'Lulus Seleksi (Diterima)',
                'color' => 'indigo',
            ],
            'assessed', 'verified' => [
                'status' => 'assessed',
                'label' => 'Selesai Asesmen',
                'color' => 'purple',
            ],
            'under_review' => [
                'status' => 'under_review',
                'label' => 'Sedang Diverifikasi',
                'color' => 'blue',
            ],
            'submitted' => [
                'status' => 'submitted',
                'label' => 'Menunggu Verifikasi',
                'color' => 'amber',
            ],
            'rejected' => [
                'status' => 'rejected',
                'label' => 'Tidak Lolos Seleksi',
                'color' => 'rose',
            ],
            default => [
                'status' => $app->status ?: 'draft',
                'label' => 'Draft Pendaftaran',
                'color' => 'slate',
            ],
        };
    }

    /**
     * Menentukan status terpadu, label, dan warna untuk calon siswa Jalur Trial Class.
     */
    public function resolveTrialStatus(TrialClass $trial): array
    {
        $latestOffer = $trial->relationLoaded('latestOffer') ? $trial->latestOffer : $trial->offers()->latest('id')->first();
        $isConverted = $trial->status === 'deal'
            || ($latestOffer && !empty($latestOffer->converted_student_id))
            || ($trial->relationLoaded('offers') && $trial->offers->contains(fn ($o) => !empty($o->converted_student_id)));

        if ($isConverted) {
            return [
                'status' => 'converted',
                'label' => 'Siswa Resmi (Diterima)',
                'color' => 'emerald',
            ];
        }

        if ($latestOffer) {
            $negStatus = $latestOffer->negotiation_status;
            $payStatus = $latestOffer->payment_verification_status;
            $hasReceipts = !empty($latestOffer->payment_receipt_urls) && count($latestOffer->payment_receipt_urls) > 0;

            if ($negStatus === 'deal_disetujui' || in_array($negStatus, ['verifikasi_pembayaran', 'menunggu_pembayaran', 'menunggu_verifikasi_pembayaran']) || $payStatus === 'sebagian_lunas' || $hasReceipts) {
                return [
                    'status' => 'payment_verification',
                    'label' => 'Verifikasi Pembayaran',
                    'color' => 'cyan',
                ];
            }

            if (in_array($negStatus, ['draft', 'dikirim', 'dalam_negosiasi', 'penawaran'])) {
                return [
                    'status' => 'negotiation',
                    'label' => 'Negosiasi Penawaran',
                    'color' => 'amber',
                ];
            }
        }

        if (in_array($trial->status, ['batal', 'dibatalkan', 'tidak_hadir'])) {
            return [
                'status' => 'batal',
                'label' => 'Batal / Tidak Hadir',
                'color' => 'rose',
            ];
        }

        if ($trial->status === 'selesai' || $trial->status === 'evaluasi' || !empty($trial->teacher_feedback_notes)) {
            return [
                'status' => 'completed',
                'label' => 'Selesai Observasi',
                'color' => 'purple',
            ];
        }

        if ($trial->status === 'terjadwal' || $trial->status === 'dijadwalkan' || !empty($trial->scheduled_date)) {
            return [
                'status' => 'scheduled',
                'label' => 'Jadwal Trial Siap',
                'color' => 'blue',
            ];
        }

        return [
            'status' => 'pendaftaran',
            'label' => 'Pendaftaran Baru',
            'color' => 'slate',
        ];
    }

    protected function getPpdbStatusLabel(string $status): string
    {
        return match ($status) {
            'draft' => 'Draft Pendaftaran',
            'submitted' => 'Menunggu Verifikasi',
            'under_review' => 'Sedang Diverifikasi',
            'assessed', 'verified' => 'Selesai Asesmen',
            'accepted', 'passed' => 'Lulus Seleksi (Diterima)',
            'enrolled', 'converted' => 'Siswa Resmi (Terdaftar)',
            'rejected' => 'Tidak Lolos Seleksi',
            default => ucfirst(str_replace('_', ' ', $status)),
        };
    }

    protected function getPpdbStatusColor(string $status): string
    {
        return match ($status) {
            'draft' => 'slate',
            'submitted' => 'amber',
            'under_review' => 'blue',
            'assessed', 'verified' => 'purple',
            'accepted', 'passed' => 'indigo',
            'enrolled', 'converted' => 'emerald',
            'rejected' => 'rose',
            default => 'slate',
        };
    }

    protected function getTrialStatusLabel(string $status): string
    {
        return match ($status) {
            'pendaftaran' => 'Pendaftaran Baru',
            'terjadwal', 'dijadwalkan', 'scheduled' => 'Jadwal Trial Siap',
            'selesai', 'selesai_trial', 'evaluasi', 'completed' => 'Selesai Observasi',
            'penawaran', 'negotiation' => 'Negosiasi Penawaran',
            'payment_verification', 'verifikasi_pembayaran' => 'Verifikasi Pembayaran',
            'deal', 'converted' => 'Siswa Resmi (Diterima)',
            'batal', 'dibatalkan', 'tidak_hadir' => 'Batal / Tidak Hadir',
            default => ucfirst(str_replace('_', ' ', $status)),
        };
    }

    protected function getTrialStatusColor(string $status): string
    {
        return match ($status) {
            'pendaftaran' => 'slate',
            'terjadwal', 'dijadwalkan', 'scheduled' => 'blue',
            'selesai', 'selesai_trial', 'evaluasi', 'completed' => 'purple',
            'penawaran', 'negotiation' => 'amber',
            'payment_verification', 'verifikasi_pembayaran' => 'cyan',
            'deal', 'converted' => 'emerald',
            'batal', 'dibatalkan', 'tidak_hadir' => 'rose',
            default => 'slate',
        };
    }
}
