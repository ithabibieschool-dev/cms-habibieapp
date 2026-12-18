<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\Room;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentSubjectEnrollment;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ScheduleService
{
    /**
     * Mengambil daftar jadwal mengajar dengan filter.
     *
     * @param array<string, mixed> $filters
     */
    public function getSchedules(array $filters = []): Collection
    {
        $currentMonday = Carbon::now()->startOfWeek(Carbon::MONDAY)->toDateString();
        $lastMonday = Carbon::now()->startOfWeek(Carbon::MONDAY)->addWeeks(3)->toDateString();

        $query = Schedule::with([
            'academicYear',
            'schoolClass.branch',
            'schoolClass.gradeLevel',
            'schoolClass.homeroomTeacher',
            'subject',
            'employee.subjects',
            'roomDetail.branch',
            'weeklyTopics' => fn ($q) => $q->whereBetween('week_start_date', [$currentMonday, $lastMonday]),
        ])->where('is_active', true);

        if (!empty($filters['branch_id'])) {
            $query->whereHas('schoolClass', function ($q) use ($filters) {
                $q->where('school_branch_id', $filters['branch_id']);
            });
        }

        if (!empty($filters['school_class_id'])) {
            $query->where('school_class_id', $filters['school_class_id']);
        }

        if (!empty($filters['employee_id'])) {
            $query->where('employee_id', $filters['employee_id']);
        }

        if (!empty($filters['room_id'])) {
            $query->where('room_id', $filters['room_id']);
        }

        if (!empty($filters['day_of_week']) && $filters['day_of_week'] !== 'semua') {
            $query->where('day_of_week', $filters['day_of_week']);
        }

        if (!empty($filters['academic_year_id'])) {
            $query->where('academic_year_id', $filters['academic_year_id']);
        }

        $dayOrderSql = "CASE day_of_week WHEN 'Senin' THEN 1 WHEN 'Selasa' THEN 2 WHEN 'Rabu' THEN 3 WHEN 'Kamis' THEN 4 WHEN 'Jumat' THEN 5 WHEN 'Sabtu' THEN 6 ELSE 7 END";

        return $query->orderByRaw($dayOrderSql)
            ->orderBy('start_time')
            ->get();
    }

    /**
     * Mengambil jadwal efektif siswa (jadwal kelas induk dikurangi mapel yang diganti/dibebaskan + jadwal lintas kelas).
     */
    public function getEffectiveSchedulesForStudent(Student $student, ?int $academicYearId = null): Collection
    {
        $academicYearId = $academicYearId
            ?? AcademicYear::where('is_active', true)->value('id')
            ?? AcademicYear::latest('id')->value('id');

        $overrides = StudentSubjectEnrollment::where('student_id', $student->id)
            ->where('is_active', true)
            ->when($academicYearId, fn ($q) => $q->where('academic_year_id', $academicYearId))
            ->get();

        $excludedSubjectIds = array_unique(array_merge(
            $overrides->pluck('replaced_subject_id')->filter()->all(),
            $overrides->where('enrollment_type', 'exempt')->pluck('subject_id')->filter()->all()
        ));

        $crossClassPairs = $overrides->where('enrollment_type', 'cross_class')
            ->filter(fn ($ov) => $ov->target_school_class_id && $ov->subject_id)
            ->values();

        if (!$student->current_class_id && $crossClassPairs->isEmpty()) {
            return new Collection();
        }

        $dayOrderSql = "CASE day_of_week WHEN 'Senin' THEN 1 WHEN 'Selasa' THEN 2 WHEN 'Rabu' THEN 3 WHEN 'Kamis' THEN 4 WHEN 'Jumat' THEN 5 WHEN 'Sabtu' THEN 6 ELSE 7 END";

        return Schedule::with(['subject', 'employee', 'schoolClass', 'roomDetail'])
            ->where('is_active', true)
            ->when($academicYearId, fn ($q) => $q->where('academic_year_id', $academicYearId))
            ->where(function ($q) use ($student, $excludedSubjectIds, $crossClassPairs) {
                if ($student->current_class_id) {
                    $q->where(function ($home) use ($student, $excludedSubjectIds) {
                        $home->where('school_class_id', $student->current_class_id);
                        if (!empty($excludedSubjectIds)) {
                            $home->whereNotIn('subject_id', $excludedSubjectIds);
                        }
                    });
                }

                foreach ($crossClassPairs as $pair) {
                    $q->orWhere(function ($cross) use ($pair) {
                        $cross->where('school_class_id', $pair->target_school_class_id)
                            ->where('subject_id', $pair->subject_id);
                    });
                }
            })
            ->orderByRaw($dayOrderSql)
            ->orderBy('start_time')
            ->get();
    }

    /**
     * Membuat jadwal mengajar baru dengan validasi bentrok waktu (conflict detection).
     *
     * @param array<string, mixed> $data
     */
    public function createSchedule(array $data): Schedule
    {
        $this->validateConflict($data);

        $roomId = !empty($data['room_id']) ? (int) $data['room_id'] : null;
        $roomName = $data['room'] ?? null;

        if ($roomId && empty($roomName)) {
            $roomModel = Room::find($roomId);
            $roomName = $roomModel ? $roomModel->name : 'Ruang Kelas';
        }

        return Schedule::create([
            'academic_year_id' => $data['academic_year_id'],
            'school_class_id' => $data['school_class_id'],
            'subject_id' => $data['subject_id'],
            'employee_id' => !empty($data['employee_id']) ? (int) $data['employee_id'] : null,
            'day_of_week' => $data['day_of_week'],
            'start_time' => $data['start_time'],
            'end_time' => $data['end_time'],
            'room_id' => $roomId,
            'room' => !empty($roomName) ? $roomName : '-',
            'topic' => $data['topic'] ?? null,
            'notes' => $data['notes'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ]);
    }

    /**
     * Memperbarui jadwal mengajar yang sudah ada.
     *
     * @param array<string, mixed> $data
     */
    public function updateSchedule(int $id, array $data): Schedule
    {
        $schedule = Schedule::findOrFail($id);

        $this->validateConflict($data, $id);

        $roomId = array_key_exists('room_id', $data) ? (!empty($data['room_id']) ? (int) $data['room_id'] : null) : $schedule->room_id;
        $roomName = $data['room'] ?? $schedule->room;

        if ($roomId && (empty($roomName) || $roomId !== $schedule->room_id)) {
            $roomModel = Room::find($roomId);
            if ($roomModel) {
                $roomName = $roomModel->name;
            }
        }

        $schedule->update([
            'academic_year_id' => $data['academic_year_id'] ?? $schedule->academic_year_id,
            'school_class_id' => $data['school_class_id'] ?? $schedule->school_class_id,
            'subject_id' => $data['subject_id'] ?? $schedule->subject_id,
            'employee_id' => array_key_exists('employee_id', $data)
                ? (!empty($data['employee_id']) ? (int) $data['employee_id'] : null)
                : $schedule->employee_id,
            'day_of_week' => $data['day_of_week'] ?? $schedule->day_of_week,
            'start_time' => $data['start_time'] ?? $schedule->start_time,
            'end_time' => $data['end_time'] ?? $schedule->end_time,
            'room_id' => $roomId,
            'room' => !empty($roomName) ? $roomName : '-',
            'topic' => $data['topic'] ?? $schedule->topic,
            'notes' => $data['notes'] ?? $schedule->notes,
            'is_active' => $data['is_active'] ?? $schedule->is_active,
        ]);

        return $schedule;
    }

    /**
     * Menghapus jadwal mengajar.
     */
    public function deleteSchedule(int $id): void
    {
        $schedule = Schedule::findOrFail($id);
        $schedule->delete();
    }

    /**
     * Menetapkan guru sebagai wali kelas pada rombel tertentu.
     */
    public function assignHomeroomTeacher(int $schoolClassId, ?int $employeeId): SchoolClass
    {
        return DB::transaction(function () use ($schoolClassId, $employeeId) {
            $class = SchoolClass::findOrFail($schoolClassId);
            $class->update(['homeroom_teacher_id' => $employeeId]);

            return $class->loadMissing(['homeroomTeacher', 'gradeLevel']);
        });
    }

    /**
     * Menetapkan banyak kelas binaan wali kelas sekaligus untuk seorang guru.
     *
     * @param array<int> $schoolClassIds
     */
    public function assignTeacherHomeroomClasses(int $employeeId, array $schoolClassIds): void
    {
        DB::transaction(function () use ($employeeId, $schoolClassIds) {
            $cleanIds = array_values(array_unique(array_map('intval', $schoolClassIds)));

            SchoolClass::where('homeroom_teacher_id', $employeeId)
                ->when(!empty($cleanIds), fn ($q) => $q->whereNotIn('id', $cleanIds))
                ->update(['homeroom_teacher_id' => null]);

            if (!empty($cleanIds)) {
                SchoolClass::whereIn('id', $cleanIds)
                    ->update(['homeroom_teacher_id' => $employeeId]);
            }
        });
    }

    /**
     * Menetapkan daftar mata pelajaran yang diampu oleh seorang guru.
     *
     * @param array<int> $subjectIds
     */
    public function assignTeacherSubjects(int $employeeId, array $subjectIds): Employee
    {
        $employee = Employee::findOrFail($employeeId);
        $employee->subjects()->sync($subjectIds);

        return $employee->loadMissing('subjects');
    }

    /**
     * Menghasilkan rekapitulasi beban mengajar guru (Workload & Duty Distribution).
     *
     * @return array<int, array<string, mixed>>
     */
    public function getTeacherWorkloadSummary(?int $academicYearId = null): array
    {
        $resolvedAcademicYearId = $academicYearId
            ?? AcademicYear::where('is_active', true)->value('id');

        $teachers = Employee::where('is_active', true)
            ->whereIn('type', ['guru', 'kepala_sekolah', 'konselor_bk'])
            ->with([
                'subjects',
                'homeroomClass.gradeLevel',
                'homeroomClasses.gradeLevel',
                'schedules' => function ($q) use ($resolvedAcademicYearId) {
                    $q->where('is_active', true)
                        ->when($resolvedAcademicYearId, fn ($sq) => $sq->where('academic_year_id', $resolvedAcademicYearId))
                        ->with(['schoolClass', 'subject']);
                },
            ])
            ->orderBy('name')
            ->get();

        $jpSettings = app(SettingService::class)->getScheduleJpSettings();
        $jpDuration = $jpSettings['jp_duration_minutes'];
        $targetJp = $jpSettings['target_jp_per_week'];

        return $teachers->map(function (Employee $teacher) use ($jpDuration, $targetJp) {
            $schedules = $teacher->schedules;
            $totalMinutes = 0;

            foreach ($schedules as $s) {
                try {
                    $start = Carbon::createFromFormat('H:i', substr($s->start_time, 0, 5));
                    $end = Carbon::createFromFormat('H:i', substr($s->end_time, 0, 5));
                    $totalMinutes += abs($end->diffInMinutes($start));
                } catch (\Carbon\Exceptions\InvalidFormatException|\InvalidArgumentException) {
                    $totalMinutes += $jpDuration * 2; // Fallback 2 JP
                }
            }

            // Durasi 1 Jam Pelajaran (JP) mengikuti pengaturan sekolah
            $teachingJp = round($totalMinutes / $jpDuration, 1);
            // Ekuivalensi tugas tambahan sesuai Permendikbud:
            // - Wali Kelas: diakui 6 JP
            // - Kepala Sekolah: ekuivalen target penuh JP mingguan
            $additionalDutyJp = 0;
            if ($teacher->type === 'kepala_sekolah') {
                $additionalDutyJp = $targetJp;
            } elseif ($teacher->homeroomClasses->isNotEmpty() || $teacher->homeroomClass) {
                $additionalDutyJp = 6;
            }

            $totalJp = $teachingJp + $additionalDutyJp;

            return [
                'employee_id' => $teacher->id,
                'name' => $teacher->name,
                'nip' => $teacher->nip,
                'nuptk' => $teacher->nuptk,
                'type' => $teacher->type,
                'employment_status' => $teacher->employment_status,
                'homeroom_class' => $teacher->homeroomClass ? $teacher->homeroomClass->name : null,
                'homeroom_class_detail' => $teacher->homeroomClass ? [
                    'id' => $teacher->homeroomClass->id,
                    'name' => $teacher->homeroomClass->name,
                    'grade' => $teacher->homeroomClass->gradeLevel?->name,
                ] : null,
                'subjects' => $teacher->subjects->pluck('name')->toArray(),
                'subjects_detail' => $teacher->subjects->map(fn($sb) => [
                    'id' => $sb->id,
                    'name' => $sb->name,
                    'code' => $sb->code,
                ])->toArray(),
                'total_sessions' => $schedules->count(),
                'total_minutes' => $totalMinutes,
                'total_jp' => $totalJp,
                'is_target_met' => $totalJp >= $targetJp,
                'target_fulfilled' => $totalJp >= $targetJp,
            ];
        })->toArray();
    }

    /**
     * Memeriksa bentrok jadwal (guru, kelas, atau ruang yang tumpang tindih pada hari dan jam yang sama).
     *
     * @param array<string, mixed> $data
     */
    protected function validateConflict(array $data, ?int $excludeId = null): void
    {
        $day = $data['day_of_week'];
        $startTime = $data['start_time'];
        $endTime = $data['end_time'];
        $employeeId = $data['employee_id'] ?? null;
        $classId = $data['school_class_id'];
        $room = $data['room'] ?? null;

        // 1. Cek bentrok guru (jika guru pengampu diisi, guru tidak boleh mengajar 2 kelas bersamaan)
        if (!empty($employeeId)) {
            $teacherConflict = Schedule::where('employee_id', $employeeId)
                ->where('day_of_week', $day)
                ->where('is_active', true)
                ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
                ->where(fn($q) => $this->applyTimeOverlapFilter($q, $startTime, $endTime))
                ->with(['schoolClass', 'subject'])
                ->first();

            if ($teacherConflict) {
                $msg = "Bentrok Jadwal Guru: Pendidik bersangkutan sudah memiliki jadwal mengajar di kelas {$teacherConflict->schoolClass?->name} ({$teacherConflict->subject?->name}) pada hari {$day} pukul {$teacherConflict->start_time} - {$teacherConflict->end_time}.";
                throw ValidationException::withMessages(['employee_id' => $msg]);
            }
        }

        // 2. Cek bentrok kelas (rombel yang sama tidak boleh memiliki 2 mata pelajaran di jam yang sama)
        $classConflict = Schedule::where('school_class_id', $classId)
            ->where('day_of_week', $day)
            ->where('is_active', true)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->where(fn($q) => $this->applyTimeOverlapFilter($q, $startTime, $endTime))
            ->with(['subject', 'employee'])
            ->first();

        if ($classConflict) {
            $msg = "Bentrok Jadwal Kelas: Rombel ini telah terisi mata pelajaran {$classConflict->subject?->name} oleh {$classConflict->employee?->name} pada hari {$day} pukul {$classConflict->start_time} - {$classConflict->end_time}.";
            throw ValidationException::withMessages(['school_class_id' => $msg]);
        }

        // 3. Cek bentrok pemakaian ruangan (Room collision)
        $roomId = !empty($data['room_id']) ? (int) $data['room_id'] : null;

        if ($roomId) {
            $roomConflict = Schedule::where('room_id', $roomId)
                ->where('day_of_week', $day)
                ->where('is_active', true)
                ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
                ->where(fn($q) => $this->applyTimeOverlapFilter($q, $startTime, $endTime))
                ->with(['schoolClass', 'subject', 'employee', 'roomDetail'])
                ->first();

            if ($roomConflict) {
                $targetRoomName = $roomConflict->roomDetail?->name ?? "Ruang #{$roomId}";
                $msg = "Bentrok Pemakaian Ruangan: {$targetRoomName} sedang dijadwalkan untuk kelas {$roomConflict->schoolClass?->name} ({$roomConflict->subject?->name} - {$roomConflict->employee?->name}) pada hari {$day} pukul {$roomConflict->start_time} - {$roomConflict->end_time}. Silakan pilih ruangan lain atau ubah jam.";
                throw ValidationException::withMessages(['room_id' => $msg]);
            }
        } elseif ($room && $room !== '-' && !str_contains(strtolower($room), 'daring') && !str_contains(strtolower($room), 'kelas')) {
            $roomConflict = Schedule::where('room', $room)
                ->where('day_of_week', $day)
                ->where('is_active', true)
                ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
                ->where(fn($q) => $this->applyTimeOverlapFilter($q, $startTime, $endTime))
                ->with(['schoolClass', 'subject'])
                ->first();

            if ($roomConflict) {
                $msg = "Bentrok Ruangan: Fasilitas '{$room}' sedang digunakan oleh kelas {$roomConflict->schoolClass?->name} pada jam tersebut.";
                throw ValidationException::withMessages(['room' => $msg]);
            }
        }
    }

    /**
     * Filter overlap interval waktu secara ketat sehingga slot yang bersebelahan
     * (misal 07:00-07:45 dan 07:45-08:30) tidak dianggap bentrok.
     */
    protected function applyTimeOverlapFilter($query, string $startTime, string $endTime): void
    {
        $query->where('start_time', '<', $endTime)
            ->where('end_time', '>', $startTime);
    }

    /**
     * Menghasilkan ringkasan utilisasi dan status pemakaian ruangan secara real-time & mingguan.
     *
     * @return array<string, mixed>
     */
    public function getRoomOccupancySummary(?int $academicYearId = null): array
    {
        $dayMap = [
            1 => 'Senin',
            2 => 'Selasa',
            3 => 'Rabu',
            4 => 'Kamis',
            5 => 'Jumat',
            6 => 'Sabtu',
            7 => 'Minggu',
        ];
        $currentDayName = $dayMap[Carbon::now()->dayOfWeekIso] ?? 'Senin';
        $currentTime = Carbon::now()->format('H:i');

        $rooms = Room::where('is_active', true)
            ->with(['schedules' => function ($q) use ($academicYearId) {
                $q->where('is_active', true)
                    ->when($academicYearId, fn($sq) => $sq->where('academic_year_id', $academicYearId))
                    ->with(['schoolClass.gradeLevel', 'subject', 'employee'])
                    ->orderByRaw("CASE day_of_week WHEN 'Senin' THEN 1 WHEN 'Selasa' THEN 2 WHEN 'Rabu' THEN 3 WHEN 'Kamis' THEN 4 WHEN 'Jumat' THEN 5 WHEN 'Sabtu' THEN 6 ELSE 7 END")
                    ->orderBy('start_time');
            }])
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        $occupiedCount = 0;
        $totalSessionsCount = 0;
        $classroomCount = 0;
        $specializedFacilityCount = 0;

        $roomCards = $rooms->map(function ($room) use ($currentDayName, $currentTime, &$occupiedCount, &$totalSessionsCount, &$classroomCount, &$specializedFacilityCount) {
            $schedules = $room->schedules;
            $totalSessionsCount += $schedules->count();

            if ($room->type === 'kelas_teori') {
                $classroomCount++;
            } else {
                $specializedFacilityCount++;
            }

            // Hitung total jam pelajaran (JP @ 45 menit)
            $totalMinutes = 0;
            foreach ($schedules as $s) {
                try {
                    $start = Carbon::parse($s->start_time);
                    $end = Carbon::parse($s->end_time);
                    $totalMinutes += $end->diffInMinutes($start);
                } catch (\Exception $e) {
                    $totalMinutes += 90;
                }
            }
            $totalJp = round($totalMinutes / 45);

            // Cek pemakaian saat ini (live occupancy)
            $currentSchedule = $schedules->first(function ($s) use ($currentDayName, $currentTime) {
                return $s->day_of_week === $currentDayName
                    && $s->start_time <= $currentTime
                    && $s->end_time >= $currentTime;
            });

            // Jadwal berikutnya hari ini
            $nextSchedule = $schedules->first(function ($s) use ($currentDayName, $currentTime) {
                return $s->day_of_week === $currentDayName && $s->start_time > $currentTime;
            });

            $isOccupied = $currentSchedule !== null;
            if ($isOccupied) {
                $occupiedCount++;
            }

            return [
                'id' => $room->id,
                'name' => $room->name,
                'code' => $room->code,
                'type' => $room->type,
                'type_label' => $room->type_label,
                'building' => $room->building,
                'capacity' => $room->capacity,
                'facilities' => $room->facilities ?? [],
                'description' => $room->description,
                'total_sessions' => $schedules->count(),
                'total_jp' => $totalJp,
                'is_occupied_now' => $isOccupied,
                'current_occupancy' => $currentSchedule ? [
                    'class_name' => $currentSchedule->schoolClass?->name,
                    'subject_name' => $currentSchedule->subject?->name,
                    'teacher_name' => $currentSchedule->employee?->name,
                    'time_slot' => "{$currentSchedule->start_time} - {$currentSchedule->end_time}",
                    'topic' => $currentSchedule->topic,
                ] : null,
                'next_schedule' => $nextSchedule ? [
                    'class_name' => $nextSchedule->schoolClass?->name,
                    'subject_name' => $nextSchedule->subject?->name,
                    'teacher_name' => $nextSchedule->employee?->name,
                    'start_time' => $nextSchedule->start_time,
                ] : null,
                'schedules' => $schedules->values(),
            ];
        });

        return [
            'metrics' => [
                'total_rooms' => $rooms->count(),
                'occupied_now' => $occupiedCount,
                'available_now' => $rooms->count() - $occupiedCount,
                'classroom_count' => $classroomCount,
                'specialized_count' => $specializedFacilityCount,
                'total_sessions' => $totalSessionsCount,
                'current_day' => $currentDayName,
                'current_time' => $currentTime,
            ],
            'rooms' => $roomCards->values()->toArray(),
        ];
    }
}

