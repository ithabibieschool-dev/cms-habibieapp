<?php

namespace App\Http\Controllers;

use App\Http\Requests\AutoFillScheduleWeeklyTopicRequest;
use App\Http\Requests\UpsertScheduleWeeklyTopicRequest;
use App\Models\Schedule;
use App\Models\ScheduleWeeklyTopic;
use App\Models\SubjectTopic;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ScheduleWeeklyTopicController extends Controller
{
    /**
     * Memastikan pengguna berhak mengatur topik mingguan jadwal ini
     * (pengelola jadwal/akademik atau guru pengampu jadwal tersebut).
     */
    protected function authorizeScheduleAccess(Request $request, Schedule $schedule): void
    {
        $user = $request->user();
        if (!$user) {
            abort(403);
        }

        if ($user->canAny(['schedules.manage', 'staff.manage', 'academic.manage'])) {
            return;
        }

        $employeeId = $user->employee?->id;
        if ($employeeId && (int) $schedule->employee_id === (int) $employeeId) {
            return;
        }

        abort(403, 'Anda tidak memiliki izin untuk mengubah topik jadwal ini.');
    }

    /**
     * Menyimpan atau memperbarui topik mengajar untuk minggu tertentu.
     */
    public function upsert(UpsertScheduleWeeklyTopicRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $schedule = Schedule::findOrFail($validated['teaching_schedule_id']);
        $this->authorizeScheduleAccess($request, $schedule);

        $weekStart = Carbon::parse($validated['week_start_date'])
            ->startOfWeek(Carbon::MONDAY)
            ->toDateString();

        ScheduleWeeklyTopic::updateOrCreate(
            [
                'teaching_schedule_id' => $schedule->id,
                'week_start_date' => $weekStart,
            ],
            [
                'subject_topic_id' => $validated['subject_topic_id'] ?? null,
                'topic' => trim($validated['topic']),
                'notes' => !empty($validated['notes']) ? trim($validated['notes']) : null,
                'created_by' => $request->user()?->id,
            ]
        );

        return redirect()->back()->with('success', 'Topik mengajar mingguan berhasil disimpan.');
    }

    /**
     * Mengisi otomatis topik minggu-minggu mendatang dari urutan SubjectTopic Kurikulum.
     */
    public function autoFill(AutoFillScheduleWeeklyTopicRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $schedule = Schedule::with('schoolClass')->findOrFail($validated['teaching_schedule_id']);
        $this->authorizeScheduleAccess($request, $schedule);

        $gradeLevelId = $schedule->schoolClass?->grade_level_id;
        $topics = SubjectTopic::where('subject_id', $schedule->subject_id)
            ->where('is_active', true)
            ->when($gradeLevelId, function ($q) use ($gradeLevelId) {
                $q->where(function ($sub) use ($gradeLevelId) {
                    $sub->where('grade_level_id', $gradeLevelId)->orWhereNull('grade_level_id');
                });
            })
            ->orderByRaw('CASE WHEN grade_level_id IS NULL THEN 1 ELSE 0 END')
            ->orderBy('order')
            ->orderBy('id')
            ->get();

        if ($topics->isEmpty()) {
            return redirect()->back()->with('error', 'Belum ada pembagian materi (topik) aktif di Kurikulum untuk mata pelajaran ini.');
        }

        $startMonday = Carbon::parse($validated['week_start_date'])->startOfWeek(Carbon::MONDAY);
        $weeksCount = (int) ($validated['weeks_count'] ?? min(8, $topics->count()));
        $overwrite = (bool) ($validated['overwrite'] ?? false);
        $filled = 0;

        foreach ($topics->take($weeksCount) as $idx => $subjectTopic) {
            $weekDate = $startMonday->copy()->addWeeks($idx)->toDateString();
            $existing = ScheduleWeeklyTopic::where('teaching_schedule_id', $schedule->id)
                ->whereDate('week_start_date', $weekDate)
                ->first();

            if ($existing && !$overwrite) {
                continue;
            }

            ScheduleWeeklyTopic::updateOrCreate(
                [
                    'teaching_schedule_id' => $schedule->id,
                    'week_start_date' => $weekDate,
                ],
                [
                    'subject_topic_id' => $subjectTopic->id,
                    'topic' => $subjectTopic->name,
                    'notes' => $subjectTopic->description,
                    'created_by' => $request->user()?->id,
                ]
            );
            $filled++;
        }

        return redirect()->back()->with('success', "Berhasil mengisi otomatis {$filled} topik mingguan dari Kurikulum.");
    }

    /**
     * Menghapus topik mingguan tertentu (kembali ke topik default jadwal).
     */
    public function destroy(Request $request, ScheduleWeeklyTopic $weeklyTopic): RedirectResponse
    {
        $schedule = $weeklyTopic->schedule;
        if ($schedule) {
            $this->authorizeScheduleAccess($request, $schedule);
        }

        $weeklyTopic->delete();

        return redirect()->back()->with('success', 'Topik mingguan berhasil dihapus.');
    }
}
