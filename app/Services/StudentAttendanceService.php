<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\Subject;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class StudentAttendanceService
{
    public function __construct(
        protected ?SettingService $settingService = null
    ) {
        $this->settingService = $settingService ?? app(SettingService::class);
    }
    /**
     * Get class attendance sheet for a specific date, class, and attendance type.
     */
    public function getClassAttendanceSheet(
        int $classId,
        string $date,
        string $attendanceType = 'harian',
        ?int $subjectId = null
    ): array {
        $class = SchoolClass::with(['gradeLevel', 'homeroomTeacher', 'academicYear'])->findOrFail($classId);
        $subject = $subjectId ? Subject::find($subjectId) : null;

        // Ambil siswa aktif yang terdaftar di kelas ini (atau peserta lintas kelas untuk absensi mapel)
        if ($attendanceType === 'mapel' && $subjectId) {
            $participantIds = app(AcademicPlacementService::class)->getParticipantStudentIdsForClassSubject(
                $classId,
                $subjectId,
                $class->academic_year_id
            );
            $studentsQuery = Student::where('status', 'aktif')
                ->whereIn('id', $participantIds ?: [0]);
        } else {
            $studentsQuery = Student::where('status', 'aktif')
                ->where(function ($q) use ($classId) {
                    $q->where('current_class_id', $classId)
                      ->orWhereHas('enrollments', function ($en) use ($classId) {
                          $en->where('school_class_id', $classId)
                             ->where('status', 'aktif');
                      });
                });
        }

        $students = $studentsQuery
            ->with(['attendances' => function ($q) use ($classId, $date, $attendanceType, $subjectId) {
                $q->where('school_class_id', $classId)
                  ->where('date', $date)
                  ->where('attendance_type', $attendanceType);

                if ($attendanceType === 'mapel' && $subjectId) {
                    $q->where('subject_id', $subjectId);
                } else {
                    $q->whereNull('subject_id');
                }
            }])
            ->orderBy('name')
            ->get();

        $totalStudents = $students->count();
        $hadir = 0;
        $terlambat = 0;
        $izin = 0;
        $sakit = 0;
        $alpa = 0;

        $items = $students->map(function ($std) use (&$hadir, &$terlambat, &$izin, &$sakit, &$alpa) {
            $att = $std->attendances->first();

            if ($att) {
                if ($att->status === 'hadir') $hadir++;
                elseif ($att->status === 'terlambat') $terlambat++;
                elseif ($att->status === 'izin') $izin++;
                elseif ($att->status === 'sakit') $sakit++;
                elseif ($att->status === 'alpa') $alpa++;
            }

            return [
                'id' => $std->id,
                'name' => $std->name,
                'gender' => $std->gender,
                'nisn' => $std->nisn,
                'nis' => $std->nis,
                'learning_type' => $std->learning_type,
                'attendance' => $att ? [
                    'id' => $att->id,
                    'status' => $att->status,
                    'check_in' => $att->check_in ? substr($att->check_in, 0, 5) : null,
                    'notes' => $att->notes,
                    'session_name' => $att->session_name,
                ] : null,
            ];
        });

        $recordedCount = $hadir + $terlambat + $izin + $sakit + $alpa;
        $unrecordedCount = max(0, $totalStudents - $recordedCount);
        $presentTotal = $hadir + $terlambat;
        $attendanceRate = $totalStudents > 0 ? round(($presentTotal / $totalStudents) * 100, 1) : 0;

        return [
            'class' => $class,
            'subject' => $subject,
            'students' => $items,
            'stats' => [
                'total_students' => $totalStudents,
                'hadir' => $hadir,
                'terlambat' => $terlambat,
                'izin' => $izin,
                'sakit' => $sakit,
                'alpa' => $alpa,
                'belum_absen' => $unrecordedCount,
                'attendance_rate' => $attendanceRate,
            ],
        ];
    }

    /**
     * Record bulk attendance for an entire class sheet.
     */
    public function recordBulkAttendance(
        int $classId,
        string $date,
        string $attendanceType,
        ?int $subjectId,
        ?string $sessionName,
        array $records,
        ?int $recordedById = null
    ): int {
        $class = SchoolClass::findOrFail($classId);
        $academicYearId = $class->academic_year_id;

        return DB::transaction(function () use (
            $classId,
            $date,
            $attendanceType,
            $subjectId,
            $sessionName,
            $records,
            $recordedById,
            $academicYearId
        ) {
            $updated = 0;

            $existingQuery = StudentAttendance::where('school_class_id', $classId)
                ->where('date', $date)
                ->where('attendance_type', $attendanceType);

            if ($attendanceType === 'mapel' && $subjectId) {
                $existingQuery->where('subject_id', $subjectId);
            } else {
                $existingQuery->whereNull('subject_id');
            }

            $existingMap = $existingQuery->get()->keyBy('student_id');

            foreach ($records as $item) {
                if (empty($item['student_id']) || empty($item['status'])) {
                    continue;
                }

                $studentId = (int) $item['student_id'];
                $attendance = $existingMap->get($studentId);

                $attributes = [
                    'student_id' => $studentId,
                    'school_class_id' => $classId,
                    'academic_year_id' => $academicYearId,
                    'attendance_type' => $attendanceType,
                    'subject_id' => $attendanceType === 'mapel' ? $subjectId : null,
                    'date' => $date,
                    'session_name' => $sessionName ?? ($attendanceType === 'harian' ? 'Harian' : 'Sesi Mapel'),
                    'status' => $item['status'],
                    'check_in' => !empty($item['check_in']) ? $item['check_in'] : null,
                    'notes' => !empty($item['notes']) ? $item['notes'] : null,
                    'recorded_by_id' => $recordedById,
                ];

                if ($attendance) {
                    $attendance->update($attributes);
                } else {
                    $created = StudentAttendance::create($attributes);
                    $existingMap->put($studentId, $created);
                }

                $updated++;
            }

            return $updated;
        });
    }

    /**
     * Quick action to mark all enrolled students in the class as present.
     */
    public function quickMarkAllClassPresent(
        int $classId,
        string $date,
        string $attendanceType,
        ?int $subjectId,
        ?int $recordedById = null
    ): int {
        $class = SchoolClass::findOrFail($classId);
        $academicYearId = $class->academic_year_id;

        if ($attendanceType === 'mapel' && $subjectId) {
            $participantIds = app(AcademicPlacementService::class)->getParticipantStudentIdsForClassSubject(
                $classId,
                $subjectId,
                $academicYearId
            );
            $students = Student::where('status', 'aktif')
                ->whereIn('id', $participantIds ?: [0])
                ->get();
        } else {
            $students = Student::where('status', 'aktif')
                ->where(function ($q) use ($classId) {
                    $q->where('current_class_id', $classId)
                      ->orWhereHas('enrollments', function ($en) use ($classId) {
                          $en->where('school_class_id', $classId)
                             ->where('status', 'aktif');
                      });
                })
                ->get();
        }

        $count = 0;

        DB::transaction(function () use (
            $students,
            $classId,
            $academicYearId,
            $date,
            $attendanceType,
            $subjectId,
            $recordedById,
            &$count
        ) {
            $existingQuery = StudentAttendance::where('school_class_id', $classId)
                ->where('date', $date)
                ->where('attendance_type', $attendanceType);

            if ($attendanceType === 'mapel' && $subjectId) {
                $existingQuery->where('subject_id', $subjectId);
            } else {
                $existingQuery->whereNull('subject_id');
            }

            $existingMap = $existingQuery->get()->keyBy('student_id');

            foreach ($students as $std) {
                if (!$existingMap->has($std->id)) {
                    $created = StudentAttendance::create([
                        'student_id' => $std->id,
                        'school_class_id' => $classId,
                        'academic_year_id' => $academicYearId,
                        'attendance_type' => $attendanceType,
                        'subject_id' => $attendanceType === 'mapel' ? $subjectId : null,
                        'date' => $date,
                        'session_name' => $attendanceType === 'harian' ? 'Harian' : 'Sesi Mapel',
                        'status' => 'hadir',
                        'check_in' => $attendanceType === 'harian' ? '07:00' : null,
                        'notes' => 'Presensi cepat serentak',
                        'recorded_by_id' => $recordedById,
                    ]);
                    $existingMap->put($std->id, $created);
                    $count++;
                }
            }
        });

        return $count;
    }

    /**
     * Ekstrak kode identifikasi siswa dari string QR URL atau input barcode mentah.
     */
    public function extractIdentifierFromQr(string $rawCode): string
    {
        $trimmed = trim($rawCode);

        if (str_contains($trimmed, '/verify-student/')) {
            $parts = explode('/verify-student/', $trimmed);
            $tail = end($parts);
            $tail = explode('?', $tail)[0];
            $tail = trim($tail, "/ \t\n\r\0\x0B");

            return $tail;
        }

        return $trimmed;
    }

    /**
     * Proses pemindaian kode QR / Barcode kartu pelajar untuk presensi cepat.
     */
    public function scanQrAttendance(
        string $rawCode,
        string $date,
        string $attendanceType = 'harian',
        ?int $selectedClassId = null,
        ?int $subjectId = null,
        ?string $checkInTime = null,
        ?int $recordedById = null,
        ?array $allowedClassIds = null
    ): array {
        $identifier = $this->extractIdentifierFromQr($rawCode);

        if ($identifier === '') {
            return [
                'success' => false,
                'already_recorded' => false,
                'message' => 'Kode QR / Barcode kosong atau tidak valid.',
            ];
        }

        $student = Student::where('status', 'aktif')
            ->where(function ($q) use ($identifier) {
                $q->where('nisn', $identifier)
                    ->orWhere('nis', $identifier);

                if (is_numeric($identifier)) {
                    $q->orWhere('id', (int) $identifier);
                }
            })
            ->with(['currentClass.gradeLevel', 'enrollments.schoolClass.gradeLevel'])
            ->first();

        if (!$student) {
            return [
                'success' => false,
                'already_recorded' => false,
                'message' => "Siswa aktif dengan kode '{$identifier}' tidak ditemukan.",
            ];
        }

        $studentClass = $student->currentClass
            ?? $student->enrollments->where('status', 'aktif')->first()?->schoolClass;

        if (!$studentClass) {
            return [
                'success' => false,
                'already_recorded' => false,
                'message' => "Siswa {$student->name} belum terdaftar di rombel kelas aktif manapun.",
            ];
        }

        // Validasi kelas pada mode sesi mata pelajaran (Terkunci per rombel)
        if ($attendanceType === 'mapel' && $selectedClassId) {
            $enrolledInSelected = $student->current_class_id === $selectedClassId
                || $student->enrollments->where('status', 'aktif')->where('school_class_id', $selectedClassId)->isNotEmpty();

            if (!$enrolledInSelected) {
                return [
                    'success' => false,
                    'already_recorded' => false,
                    'message' => "Siswa {$student->name} terdaftar di kelas {$studentClass->name}, bukan di kelas yang sedang dibuka.",
                    'student' => [
                        'id' => $student->id,
                        'name' => $student->name,
                        'nisn' => $student->nisn,
                        'nis' => $student->nis,
                        'class_id' => $studentClass->id,
                        'class_name' => $studentClass->name,
                    ],
                ];
            }

            $targetClass = SchoolClass::find($selectedClassId) ?? $studentClass;
        } else {
            // Mode harian: fleksibel lintas kelas (otomatis masuk ke rombel siswa)
            $targetClass = $studentClass;
        }

        $targetClassId = $targetClass->id;
        if ($allowedClassIds !== null && !in_array((int) $targetClassId, array_map('intval', $allowedClassIds), true)) {
            return [
                'success' => false,
                'already_recorded' => false,
                'forbidden' => true,
                'message' => "Anda tidak memiliki otorisasi mengajar untuk kelas {$targetClass->name}.",
                'student' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'nisn' => $student->nisn,
                    'nis' => $student->nis,
                    'class_id' => $targetClass->id,
                    'class_name' => $targetClass->name,
                ],
            ];
        }

        $academicYearId = $targetClass->academic_year_id
            ?? AcademicYear::where('is_active', true)->value('id');

        $query = StudentAttendance::where('student_id', $student->id)
            ->where('school_class_id', $targetClassId)
            ->where('date', $date)
            ->where('attendance_type', $attendanceType);

        if ($attendanceType === 'mapel' && $subjectId) {
            $query->where('subject_id', $subjectId);
        } else {
            $query->whereNull('subject_id');
        }

        $existing = $query->first();

        if ($existing) {
            $existingCheckIn = $existing->check_in ? substr($existing->check_in, 0, 5) : null;

            return [
                'success' => true,
                'already_recorded' => true,
                'message' => "Siswa {$student->name} ({$targetClass->name}) sudah tercatat {$existing->status}" . ($existingCheckIn ? " pada pukul {$existingCheckIn}" : '') . '.',
                'student' => [
                    'id' => $student->id,
                    'name' => $student->name,
                    'nisn' => $student->nisn,
                    'nis' => $student->nis,
                    'gender' => $student->gender,
                    'class_id' => $targetClass->id,
                    'class_name' => $targetClass->name,
                ],
                'attendance' => [
                    'id' => $existing->id,
                    'status' => $existing->status,
                    'check_in' => $existingCheckIn,
                    'notes' => $existing->notes,
                ],
            ];
        }

        $resolvedCheckIn = $checkInTime ? substr($checkInTime, 0, 5) : Carbon::now()->format('H:i');
        $status = 'hadir';
        $notes = 'Scan QR Kartu Pelajar';

        if ($attendanceType === 'harian') {
            $startTimeStr = (string) ($this->settingService?->get('school_start_time', '07:00') ?? '07:00');
            $toleranceMinutes = (int) ($this->settingService?->get('attendance_late_tolerance', 15) ?? 15);

            try {
                $deadline = Carbon::createFromFormat('H:i', substr($startTimeStr, 0, 5))
                    ->addMinutes($toleranceMinutes)
                    ->format('H:i');

                if ($resolvedCheckIn > $deadline) {
                    $status = 'terlambat';
                    $notes = "Scan QR Kartu Pelajar (Melewati batas {$deadline})";
                }
            } catch (\Exception $e) {
                $status = 'hadir';
            }
        }

        $attendance = StudentAttendance::create([
            'student_id' => $student->id,
            'school_class_id' => $targetClassId,
            'academic_year_id' => $academicYearId,
            'attendance_type' => $attendanceType,
            'subject_id' => $attendanceType === 'mapel' ? $subjectId : null,
            'date' => $date,
            'session_name' => $attendanceType === 'harian' ? 'Harian' : 'Sesi Mapel',
            'status' => $status,
            'check_in' => $resolvedCheckIn,
            'notes' => $notes,
            'recorded_by_id' => $recordedById,
        ]);

        try {
            app(WhatsappGatewayService::class)->dispatchAttendanceAlert($attendance);
        } catch (\Throwable $e) {
            // Fail-safe: kegagalan gateway pesan tidak boleh mengganggu pencatatan presensi
            Log::warning('Gagal mengirim notifikasi presensi WhatsApp.', [
                'attendance_id' => $attendance->id,
                'error' => $e->getMessage(),
            ]);
        }

        $statusLabel = $status === 'terlambat' ? 'TERLAMBAT' : 'HADIR';

        return [
            'success' => true,
            'already_recorded' => false,
            'message' => "Presensi {$statusLabel} berhasil dicatat untuk {$student->name} ({$targetClass->name}) pukul {$resolvedCheckIn}.",
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'nisn' => $student->nisn,
                'nis' => $student->nis,
                'gender' => $student->gender,
                'class_id' => $targetClass->id,
                'class_name' => $targetClass->name,
            ],
            'attendance' => [
                'id' => $attendance->id,
                'status' => $attendance->status,
                'check_in' => substr((string) $attendance->check_in, 0, 5),
                'notes' => $attendance->notes,
            ],
        ];
    }
}
