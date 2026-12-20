<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLearningLkpdRequest;
use App\Http\Requests\UpdateLearningLkpdRequest;
use App\Models\Employee;
use App\Models\LearningLkpd;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class LearningLkpdController extends Controller
{
    public function store(StoreLearningLkpdRequest $request): RedirectResponse
    {
        $user = $request->user();
        $employee = Employee::where('user_id', $user->id)->first();
        $data = $request->validated();

        if (! empty($data['teaching_schedule_id']) && ! $this->canManageAll($user)) {
            $schedule = Schedule::find($data['teaching_schedule_id']);
            if ($schedule && $employee && $schedule->employee_id !== $employee->id) {
                abort(403, 'Anda tidak berwenang menggunakan jadwal guru lain.');
            }
        }

        $file = $request->file('file');
        $path = $file->store('learning_lkpds', 'public');

        LearningLkpd::create([
            'employee_id' => $employee?->id,
            'user_id' => $user->id,
            'subject_id' => (int) $data['subject_id'],
            'subject_topic_id' => ! empty($data['subject_topic_id']) ? (int) $data['subject_topic_id'] : null,
            'subject_topic_module_id' => ! empty($data['subject_topic_module_id']) ? (int) $data['subject_topic_module_id'] : null,
            'teaching_schedule_id' => ! empty($data['teaching_schedule_id']) ? (int) $data['teaching_schedule_id'] : null,
            'lesson_date' => $data['lesson_date'] ?? null,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'file_path' => $path,
            'file_name' => $file->getClientOriginalName(),
            'file_mime' => $file->getMimeType(),
            'file_size' => $file->getSize() ?: 0,
        ]);

        return redirect()
            ->route('learning-materials.index', ['tab' => 'lkpd'])
            ->with('success', 'LKPD berhasil diunggah dan siap dicetak sebelum pelajaran.');
    }

    public function update(UpdateLearningLkpdRequest $request, LearningLkpd $lkpd): RedirectResponse
    {
        $user = $request->user();
        $this->authorizeOwnerOrManager($user, $lkpd);

        $data = $request->validated();
        $employee = Employee::where('user_id', $user->id)->first();

        if (! empty($data['teaching_schedule_id']) && ! $this->canManageAll($user)) {
            $schedule = Schedule::find($data['teaching_schedule_id']);
            if ($schedule && $employee && $schedule->employee_id !== $employee->id) {
                abort(403, 'Anda tidak berwenang menggunakan jadwal guru lain.');
            }
        }

        $payload = [
            'subject_id' => (int) $data['subject_id'],
            'subject_topic_id' => ! empty($data['subject_topic_id']) ? (int) $data['subject_topic_id'] : null,
            'subject_topic_module_id' => ! empty($data['subject_topic_module_id']) ? (int) $data['subject_topic_module_id'] : null,
            'teaching_schedule_id' => ! empty($data['teaching_schedule_id']) ? (int) $data['teaching_schedule_id'] : null,
            'lesson_date' => $data['lesson_date'] ?? null,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
        ];

        if ($request->hasFile('file')) {
            if ($lkpd->file_path && Storage::disk('public')->exists($lkpd->file_path)) {
                Storage::disk('public')->delete($lkpd->file_path);
            }
            $file = $request->file('file');
            $payload['file_path'] = $file->store('learning_lkpds', 'public');
            $payload['file_name'] = $file->getClientOriginalName();
            $payload['file_mime'] = $file->getMimeType();
            $payload['file_size'] = $file->getSize() ?: 0;
        }

        $lkpd->update($payload);

        return redirect()
            ->route('learning-materials.index', ['tab' => 'lkpd'])
            ->with('success', 'Data LKPD berhasil diperbarui.');
    }

    public function destroy(Request $request, LearningLkpd $lkpd): RedirectResponse
    {
        $this->authorizeOwnerOrManager($request->user(), $lkpd);

        if ($lkpd->file_path && Storage::disk('public')->exists($lkpd->file_path)) {
            Storage::disk('public')->delete($lkpd->file_path);
        }

        $lkpd->delete();

        return redirect()
            ->route('learning-materials.index', ['tab' => 'lkpd'])
            ->with('success', 'LKPD berhasil dihapus.');
    }

    public function download(Request $request, LearningLkpd $lkpd): BinaryFileResponse
    {
        $this->authorizeOwnerOrManager($request->user(), $lkpd);

        if (! $lkpd->file_path || ! Storage::disk('public')->exists($lkpd->file_path)) {
            abort(404, 'Berkas LKPD tidak ditemukan di server.');
        }

        return Storage::disk('public')->download(
            $lkpd->file_path,
            $lkpd->file_name ?: basename($lkpd->file_path)
        );
    }

    public function previewFile(Request $request, LearningLkpd $lkpd): BinaryFileResponse
    {
        $this->authorizeOwnerOrManager($request->user(), $lkpd);

        if (! $lkpd->file_path || ! Storage::disk('public')->exists($lkpd->file_path)) {
            abort(404, 'Berkas LKPD tidak ditemukan di server.');
        }

        $fullPath = Storage::disk('public')->path($lkpd->file_path);

        return response()->file($fullPath, [
            'Content-Type' => $lkpd->file_mime ?: mime_content_type($fullPath) ?: 'application/octet-stream',
            'Content-Disposition' => 'inline; filename="' . addslashes($lkpd->file_name ?: basename($lkpd->file_path)) . '"',
        ]);
    }

    public function print(Request $request, LearningLkpd $lkpd): Response
    {
        $this->authorizeOwnerOrManager($request->user(), $lkpd);

        $lkpd->increment('print_count');
        $lkpd->update(['last_printed_at' => now()]);

        $lkpd->load([
            'employee',
            'user',
            'subject',
            'topic',
            'module',
            'schedule.schoolClass',
            'schedule.subject',
        ]);

        return Inertia::render('LMS/Lkpd/Print', [
            'lkpd' => $lkpd,
            'previewUrl' => route('learning-materials.lkpd.preview', $lkpd),
            'downloadUrl' => route('learning-materials.lkpd.download', $lkpd),
        ]);
    }

    private function canManageAll(User $user): bool
    {
        return $user->hasAnyRole([
            'Superadmin',
            'Admin',
            'Kepala TU',
            'Wakil Kepala Sekolah',
            'Wakil Kurikulum',
            'Tata Kelola Non-Keuangan',
        ]);
    }

    private function authorizeOwnerOrManager(User $user, LearningLkpd $lkpd): void
    {
        if ($this->canManageAll($user)) {
            return;
        }

        $employeeId = Employee::where('user_id', $user->id)->value('id');
        $isOwner = $lkpd->user_id === $user->id
            || ($employeeId !== null && $lkpd->employee_id === $employeeId);

        if (! $isOwner) {
            abort(403, 'Anda hanya dapat mengelola atau mencetak LKPD milik Anda sendiri.');
        }
    }
}
