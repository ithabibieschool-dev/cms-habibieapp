<?php

namespace App\Services;

use App\Models\CashAccount;
use App\Models\Employee;
use App\Models\Extracurricular;
use App\Models\ExtracurricularAttendance;
use App\Models\ExtracurricularMember;
use App\Models\IncomeCategory;
use App\Models\Room;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentInvoice;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ExtracurricularService
{
    /**
     * Get extracurricular dashboard & club detail data.
     */
    public function getDashboardData(?int $semesterId = null, ?int $selectedClubId = null, ?string $attendanceDate = null): array
    {
        $semesters = Semester::with('academicYear')->orderByDesc('is_active')->orderByDesc('id')->get();
        $activeSemester = $semesterId
            ? $semesters->firstWhere('id', $semesterId)
            : ($semesters->firstWhere('is_active', true) ?? $semesters->first());

        $currentSemesterId = $activeSemester?->id;

        $clubs = Extracurricular::with([
            'instructor:id,name,nip',
            'room:id,name,code',
            'cashAccount:id,name',
            'incomeCategory:id,code,name',
        ])
            ->withCount(['members as active_members_count' => function ($q) use ($currentSemesterId) {
                $q->where('status', 'aktif');
                if ($currentSemesterId) {
                    $q->where('semester_id', $currentSemesterId);
                }
            }])
            ->orderBy('name')
            ->get();

        $selectedClub = $selectedClubId
            ? $clubs->firstWhere('id', $selectedClubId)
            : $clubs->first();

        $members = [];
        $attendances = [];
        $sessionHistory = [];

        if ($selectedClub && $currentSemesterId) {
            $memberRecords = ExtracurricularMember::with(['student.currentClass:id,name'])
                ->where('extracurricular_id', $selectedClub->id)
                ->where('semester_id', $currentSemesterId)
                ->where('status', 'aktif')
                ->orderBy('id')
                ->get();

            // Hitung rekap kehadiran per siswa di klub ini pada semester berjalan
            $attStats = ExtracurricularAttendance::where('extracurricular_id', $selectedClub->id)
                ->where('semester_id', $currentSemesterId)
                ->selectRaw('student_id, status, COUNT(*) as total')
                ->groupBy('student_id', 'status')
                ->get()
                ->groupBy('student_id');

            $members = $memberRecords->map(function (ExtracurricularMember $m) use ($attStats) {
                $studentAtt = $attStats->get($m->student_id, collect());
                $totalSessions = $studentAtt->sum('total');
                $hadirCount = $studentAtt->where('status', 'hadir')->sum('total');
                $rate = $totalSessions > 0 ? round(($hadirCount / $totalSessions) * 100, 1) : 0.0;

                return [
                    'id' => $m->id,
                    'student_id' => $m->student_id,
                    'student_name' => $m->student?->name ?? '-',
                    'student_nis' => $m->student?->nis ?? '-',
                    'class_name' => $m->student?->currentClass?->name ?? '-',
                    'predicate' => $m->predicate,
                    'achievement_notes' => $m->achievement_notes,
                    'joined_at' => $m->joined_at?->format('Y-m-d'),
                    'start_date' => $m->start_date?->format('Y-m-d'),
                    'end_date' => $m->end_date?->format('Y-m-d'),
                    'duration_months' => $m->duration_months,
                    'total_sessions' => (int) $totalSessions,
                    'hadir_count' => (int) $hadirCount,
                    'attendance_rate' => $rate,
                ];
            })->values()->all();

            $targetDate = $attendanceDate ?: now()->toDateString();
            $attendances = ExtracurricularAttendance::where('extracurricular_id', $selectedClub->id)
                ->where('semester_id', $currentSemesterId)
                ->whereDate('date', $targetDate)
                ->get()
                ->keyBy('student_id')
                ->map(fn ($a) => [
                    'student_id' => $a->student_id,
                    'status' => $a->status,
                    'topic' => $a->topic,
                    'notes' => $a->notes,
                ])
                ->all();

            $sessionHistory = ExtracurricularAttendance::where('extracurricular_id', $selectedClub->id)
                ->where('semester_id', $currentSemesterId)
                ->selectRaw('date, MAX(topic) as topic, COUNT(*) as total_recorded, SUM(CASE WHEN status = \'hadir\' THEN 1 ELSE 0 END) as total_hadir')
                ->groupBy('date')
                ->orderByDesc('date')
                ->limit(15)
                ->get();
        }

        return [
            'semesters' => $semesters,
            'activeSemester' => $activeSemester,
            'clubs' => $clubs,
            'selectedClub' => $selectedClub,
            'members' => $members,
            'attendances' => $attendances,
            'sessionHistory' => $sessionHistory,
            'instructors' => Employee::where('is_active', true)->orderBy('name')->get(['id', 'name', 'nip', 'type']),
            'rooms' => Room::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']),
            'cashAccounts' => CashAccount::where('is_active', true)->orderBy('name')->get(['id', 'name', 'bank_name']),
            'incomeCategories' => IncomeCategory::where('is_active', true)->orderBy('name')->get(['id', 'code', 'name']),
            'customCategories' => Extracurricular::query()->distinct()->pluck('category')->filter()->values()->all(),
            'students' => Student::with('currentClass:id,name')
                ->where('status', 'aktif')
                ->orderBy('name')
                ->limit(200)
                ->get(['id', 'name', 'nis', 'nisn', 'current_class_id']),
            'stats' => [
                'total_clubs' => $clubs->count(),
                'active_clubs' => $clubs->where('is_active', true)->count(),
                'total_members' => $clubs->sum('active_members_count'),
            ],
        ];
    }

    public function createClub(array $data): Extracurricular
    {
        return Extracurricular::create($data);
    }

    public function updateClub(Extracurricular $club, array $data): Extracurricular
    {
        $club->update($data);
        return $club;
    }

    public function deleteClub(Extracurricular $club): void
    {
        $club->delete();
    }

    /**
     * Enroll a student into an extracurricular club for a semester, enforcing quota limits.
     *
     * @param array<string, mixed> $options
     */
    public function enrollStudent(Extracurricular $club, int $studentId, int $semesterId, array $options = []): ExtracurricularMember
    {
        return DB::transaction(function () use ($club, $studentId, $semesterId, $options) {
            $lockedClub = Extracurricular::lockForUpdate()->findOrFail($club->id);

            $existing = ExtracurricularMember::where('extracurricular_id', $lockedClub->id)
                ->where('student_id', $studentId)
                ->where('semester_id', $semesterId)
                ->first();

            if ($existing && $existing->status === 'aktif') {
                throw ValidationException::withMessages([
                    'student_id' => 'Siswa tersebut sudah terdaftar aktif pada klub ekstrakurikuler ini.',
                ]);
            }

            $activeCount = ExtracurricularMember::where('extracurricular_id', $lockedClub->id)
                ->where('semester_id', $semesterId)
                ->where('status', 'aktif')
                ->lockForUpdate()
                ->count();

            if ($lockedClub->quota > 0 && $activeCount >= $lockedClub->quota) {
                throw ValidationException::withMessages([
                    'student_id' => "Kuota peserta untuk {$lockedClub->name} sudah penuh (Maksimal {$lockedClub->quota} siswa).",
                ]);
            }

            $startDate = !empty($options['start_date'])
                ? (string) $options['start_date']
                : ($lockedClub->start_date?->format('Y-m-d') ?? now()->toDateString());
            $durationMonths = !empty($options['duration_months']) ? (int) $options['duration_months'] : null;

            if (!empty($options['end_date'])) {
                $endDate = (string) $options['end_date'];
            } elseif ($durationMonths) {
                $endDate = \Carbon\Carbon::parse($startDate)
                    ->addMonthsNoOverflow(max(0, $durationMonths - 1))
                    ->endOfMonth()
                    ->format('Y-m-d');
            } else {
                $endDate = $lockedClub->end_date?->format('Y-m-d');
            }

            $member = ExtracurricularMember::updateOrCreate(
                [
                    'extracurricular_id' => $lockedClub->id,
                    'student_id' => $studentId,
                    'semester_id' => $semesterId,
                ],
                [
                    'joined_at' => $startDate,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'duration_months' => $durationMonths,
                    'status' => 'aktif',
                ]
            );

            // Terbitkan tagihan otomatis jika ekskul berbayar (sekali_bayar atau bulanan)
            if ($lockedClub->billing_type !== 'gratis' && (float) $lockedClub->fee_amount > 0) {
                $semester = Semester::with('academicYear')->find($semesterId);
                $academicYearId = $semester?->academic_year_id;
                $billingService = app(BillingPaymentService::class);

                if ($lockedClub->billing_type === 'sekali_bayar') {
                    $alreadyExists = StudentInvoice::where('student_id', $studentId)
                        ->where('extracurricular_id', $lockedClub->id)
                        ->when($academicYearId, fn ($q) => $q->where('academic_year_id', $academicYearId))
                        ->where('status', '!=', 'batal')
                        ->exists();

                    if (!$alreadyExists) {
                        $billingService->createInvoice([
                            'student_id' => $studentId,
                            'extracurricular_id' => $lockedClub->id,
                            'academic_year_id' => $academicYearId,
                            'cash_account_id' => $lockedClub->cash_account_id,
                            'income_category_id' => $lockedClub->income_category_id,
                            'title' => "Biaya Ekskul: {$lockedClub->name}",
                            'period' => \Carbon\Carbon::parse($startDate)->format('Y-m'),
                            'invoice_date' => now()->toDateString(),
                            'due_date' => now()->addDays(7)->toDateString(),
                            'total_amount' => (float) $lockedClub->fee_amount,
                            'notes' => "Tagihan sekali bayar keikutsertaan {$lockedClub->name}",
                        ]);
                    }
                } elseif ($lockedClub->billing_type === 'bulanan') {
                    $startCarbon = \Carbon\Carbon::parse($startDate);
                    $startPeriod = $startCarbon->format('Y-m');
                    $endPeriod = $endDate ? \Carbon\Carbon::parse($endDate)->format('Y-m') : null;
                    $billingDay = min(28, max(1, (int) ($lockedClub->billing_day ?? 1)));
                    $dueDay = min(28, max(1, (int) ($lockedClub->due_day ?? 10)));
                    $dueMonth = $dueDay < $billingDay ? $startCarbon->copy()->addMonthNoOverflow()->format('Y-m') : $startPeriod;

                    $billingService->createMonthlySeriesUntilAcademicYearEnd([
                        'student_id' => $studentId,
                        'extracurricular_id' => $lockedClub->id,
                        'academic_year_id' => $academicYearId,
                        'cash_account_id' => $lockedClub->cash_account_id,
                        'income_category_id' => $lockedClub->income_category_id,
                        'billing_cycle' => 'bulanan',
                        'title' => "Ekskul {$lockedClub->name}",
                        'period' => $startPeriod,
                        'period_end' => $endPeriod,
                        'invoice_date' => sprintf('%s-%02d', $startPeriod, $billingDay),
                        'due_date' => sprintf('%s-%02d', $dueMonth, $dueDay),
                        'total_amount' => (float) $lockedClub->fee_amount,
                        'notes' => "Tagihan bulanan keikutsertaan {$lockedClub->name}",
                    ]);
                }
            }

            return $member;
        });
    }

    public function removeMember(ExtracurricularMember $member): void
    {
        $member->delete();
    }

    public function evaluateMember(ExtracurricularMember $member, array $data): ExtracurricularMember
    {
        $member->update([
            'predicate' => $data['predicate'] ?? null,
            'achievement_notes' => $data['achievement_notes'] ?? null,
        ]);

        return $member;
    }

    /**
     * Record weekly extracurricular training attendance in bulk.
     */
    public function recordBulkAttendance(
        Extracurricular $club,
        int $semesterId,
        string $date,
        ?string $topic,
        array $attendances,
        ?int $recordedBy = null
    ): void {
        DB::transaction(function () use ($club, $semesterId, $date, $topic, $attendances, $recordedBy) {
            foreach ($attendances as $row) {
                ExtracurricularAttendance::updateOrCreate(
                    [
                        'extracurricular_id' => $club->id,
                        'student_id' => (int) $row['student_id'],
                        'date' => $date,
                    ],
                    [
                        'semester_id' => $semesterId,
                        'status' => $row['status'] ?? 'hadir',
                        'topic' => $topic,
                        'notes' => $row['notes'] ?? null,
                        'recorded_by' => $recordedBy,
                    ]
                );
            }
        });
    }

    /**
     * Compile student's extracurricular memberships, predicates, achievement notes, and attendance rate for Report Card.
     */
    public function getStudentExtracurricularReport(int $studentId, int $semesterId): array
    {
        $memberships = ExtracurricularMember::with(['extracurricular.instructor:id,name'])
            ->where('student_id', $studentId)
            ->where('semester_id', $semesterId)
            ->where('status', 'aktif')
            ->get();

        if ($memberships->isEmpty()) {
            return [];
        }

        $clubIds = $memberships->pluck('extracurricular_id');

        $attStats = ExtracurricularAttendance::whereIn('extracurricular_id', $clubIds)
            ->where('student_id', $studentId)
            ->where('semester_id', $semesterId)
            ->selectRaw('extracurricular_id, status, COUNT(*) as total')
            ->groupBy('extracurricular_id', 'status')
            ->get()
            ->groupBy('extracurricular_id');

        return $memberships->map(function (ExtracurricularMember $m) use ($attStats) {
            $clubAtt = $attStats->get($m->extracurricular_id, collect());
            $totalSessions = (int) $clubAtt->sum('total');
            $hadirCount = (int) $clubAtt->where('status', 'hadir')->sum('total');
            $attendanceRate = $totalSessions > 0 ? round(($hadirCount / $totalSessions) * 100, 1) : 0.0;

            $predicate = $m->predicate ?: '-';
            $defaultDesc = $m->extracurricular
                ? "Aktif mengikuti kegiatan ekstrakurikuler {$m->extracurricular->name}."
                : 'Aktif mengikuti kegiatan ekstrakurikuler.';

            return [
                'extracurricular_id' => $m->extracurricular_id,
                'name' => $m->extracurricular?->name ?? '-',
                'category' => $m->extracurricular?->category ?? '-',
                'instructor_name' => $m->extracurricular?->instructor?->name ?? '-',
                'predicate' => $predicate,
                'description' => $m->achievement_notes ?: $defaultDesc,
                'total_sessions' => $totalSessions,
                'hadir_count' => $hadirCount,
                'attendance_rate' => $attendanceRate,
            ];
        })->values()->all();
    }
}

