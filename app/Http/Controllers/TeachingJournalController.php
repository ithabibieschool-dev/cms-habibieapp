<?php

namespace App\Http\Controllers;

use App\Http\Requests\CleanTeachingJournalVoiceRequest;
use App\Http\Requests\ParseTeachingJournalNarrativeRequest;
use App\Http\Requests\StoreTeachingJournalRequest;
use App\Models\Employee;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\TeachingJournal;
use App\Services\TeachingJournalService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TeachingJournalController extends Controller
{
    public function __construct(
        protected TeachingJournalService $journalService
    ) {}

    /**
     * Menampilkan halaman Jurnal Mengajar Terstruktur, Evaluasi Suara & Hierarki Laporan Progres.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isAdmin = $user && $user->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kurikulum', 'Kepala Jurusan']);
        $employee = $user?->employee;

        $filters = $request->only([
            'school_class_id',
            'subject_id',
            'journal_date',
            'student_id',
            'teaching_schedule_id',
            'lock_class',
        ]);
        $pageData = $this->journalService->getPageData($employee, (bool) $isAdmin, $filters);

        return Inertia::render('TeachingJournal/Index', $pageData);
    }

    /**
     * Menyimpan Jurnal Mengajar KBM harian beserta evaluasi suara per siswa.
     */
    public function store(StoreTeachingJournalRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $user = $request->user();
        $isAdmin = $user && $user->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kurikulum', 'Kepala Jurusan']);
        $employee = $user?->employee;

        if (!$isAdmin) {
            if (
                !$employee ||
                !$employee->canTeachSubjectInClass((int) $validated['school_class_id'], (int) $validated['subject_id'])
            ) {
                abort(403, 'Anda tidak memiliki jadwal mengajar atau otorisasi pada kelas dan mata pelajaran ini.');
            }
        }

        if (!empty($validated['teaching_schedule_id'])) {
            $schedule = Schedule::findOrFail((int) $validated['teaching_schedule_id']);
            if (!$isAdmin && (!$employee || (int) $schedule->employee_id !== (int) $employee->id)) {
                abort(403, 'Anda tidak berwenang mengisi jurnal pada jadwal guru lain.');
            }
            if (
                (int) $schedule->school_class_id !== (int) $validated['school_class_id']
                || (int) $schedule->subject_id !== (int) $validated['subject_id']
            ) {
                abort(403, 'Kelas dan mata pelajaran tidak sesuai dengan jadwal mengajar yang dipilih.');
            }
        }

        if (!$employee) {
            $schoolClass = SchoolClass::find((int) $validated['school_class_id']);
            $employee = ($schoolClass && $schoolClass->homeroom_teacher_id)
                ? Employee::find($schoolClass->homeroom_teacher_id)
                : Employee::where('is_active', true)->firstOrFail();
        }

        $this->journalService->storeJournal(
            $validated,
            $employee,
            $request->file('documentation_photo')
        );

        return back()->with('success', 'Jurnal mengajar dan evaluasi progres suara siswa berhasil disimpan & diterbitkan ke Portal Orang Tua.');
    }

    /**
     * Endpoint Mode Narasi Kelas: Memetakan rekaman suara panjang ke siswa yang disebut & membersihkan bahasa lisan.
     */
    public function parseNarrative(ParseTeachingJournalNarrativeRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = $request->user();
        $isAdmin = $user && $user->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kurikulum', 'Kepala Jurusan']);
        $employee = $user?->employee;

        if (!$isAdmin && (!$employee || !in_array((int) $validated['school_class_id'], $employee->getAuthorizedClassIds(), true))) {
            abort(403, 'Anda tidak memiliki otorisasi untuk kelas ini.');
        }

        $mapped = $this->journalService->parseClassNarrativeToStudents(
            (int) $validated['school_class_id'],
            $validated['narrative']
        );

        return response()->json([
            'mapped_evaluations' => $mapped,
        ]);
    }

    /**
     * Endpoint pembersihan transkrip suara individu menjadi narasi formal.
     */
    public function cleanVoice(CleanTeachingJournalVoiceRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $inferredTag = $validated['achievement_tag']
            ?? $this->journalService->inferAchievementTagFromText($validated['transcript']);

        $formal = $this->journalService->cleanSpokenToFormalNarrative(
            $validated['transcript'],
            $validated['student_name'] ?? 'Siswa',
            $inferredTag
        );

        return response()->json([
            'achievement_tag' => $inferredTag,
            'formal_narrative' => $formal,
        ]);
    }

    /**
     * Menghapus jurnal mengajar beserta lampiran foto dokumentasinya.
     */
    public function destroy(Request $request, TeachingJournal $teachingJournal): RedirectResponse
    {
        $user = $request->user();
        $isAdmin = $user && $user->hasAnyRole(['Superadmin', 'Admin']);
        $employee = $user?->employee;

        if (!$isAdmin && (!$employee || (int) $teachingJournal->employee_id !== (int) $employee->id)) {
            abort(403, 'Anda tidak berhak menghapus jurnal mengajar milik guru lain.');
        }

        if ($teachingJournal->documentation_photo && Storage::disk('public')->exists($teachingJournal->documentation_photo)) {
            Storage::disk('public')->delete($teachingJournal->documentation_photo);
        }

        $teachingJournal->delete();

        return back()->with('success', 'Jurnal mengajar berhasil dihapus.');
    }
}

