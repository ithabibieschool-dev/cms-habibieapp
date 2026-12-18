<?php

namespace App\Http\Controllers;

use App\Http\Requests\GradeCbtEssayRequest;
use App\Http\Requests\LogCbtViolationRequest;
use App\Http\Requests\SaveCbtAnswerRequest;
use App\Http\Requests\SaveCbtExamRequest;
use App\Http\Requests\StartCbtExamRequest;
use App\Http\Requests\StoreCbtQuestionRequest;
use App\Http\Requests\SubmitCbtAttemptRequest;
use App\Models\AuditLog;
use App\Models\CbtExam;
use App\Models\CbtExamAttempt;
use App\Models\CbtQuestion;
use App\Models\Student;
use App\Services\CbtService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CbtController extends Controller
{
    public function __construct(
        protected CbtService $cbtService
    ) {}

    public function index(Request $request): Response
    {
        $semesterId = $request->integer('semester_id') ?: null;
        $examId = $request->integer('exam_id') ?: null;

        $data = $this->cbtService->getDashboardData($request->user(), $semesterId, $examId);

        return Inertia::render('Cbt/Index', array_merge($data, [
            'filters' => [
                'semester_id' => $data['activeSemester']?->id,
                'exam_id' => $data['selectedExam']?->id,
            ],
        ]));
    }

    public function storeExam(SaveCbtExamRequest $request): RedirectResponse
    {
        $exam = $this->cbtService->createExam($request->validated(), $request->user()?->id);

        AuditLog::record('CREATE', 'CBT', "Membuat sesi ujian CBT: {$exam->title} (Token: {$exam->token})");

        return redirect()->back()->with('success', "Ujian CBT \"{$exam->title}\" berhasil dibuat dengan token {$exam->token}.");
    }

    public function updateExam(SaveCbtExamRequest $request, CbtExam $exam): RedirectResponse
    {
        $this->cbtService->updateExam($exam, $request->validated());

        return redirect()->back()->with('success', "Konfigurasi ujian CBT \"{$exam->title}\" berhasil diperbarui.");
    }

    public function destroyExam(CbtExam $exam): RedirectResponse
    {
        $title = $exam->title;
        $this->cbtService->deleteExam($exam);

        return redirect()->back()->with('success', "Ujian CBT \"{$title}\" berhasil dihapus.");
    }

    public function storeQuestion(StoreCbtQuestionRequest $request, CbtExam $exam): RedirectResponse
    {
        $this->cbtService->storeQuestion($exam, $request->validated());

        return redirect()->back()->with('success', 'Butir soal berhasil ditambahkan ke bank soal ujian.');
    }

    public function destroyQuestion(CbtQuestion $question): RedirectResponse
    {
        $this->cbtService->deleteQuestion($question);

        return redirect()->back()->with('success', 'Butir soal berhasil dihapus.');
    }

    public function startExam(StartCbtExamRequest $request, CbtExam $exam): RedirectResponse
    {
        $validated = $request->validated();

        $student = Student::where('user_id', $request->user()?->id)->first();
        if (!$student) {
            abort(403, 'Hanya akun siswa aktif yang dapat mengerjakan sesi ujian CBT.');
        }

        $attempt = $this->cbtService->startAttempt($exam, $student, $validated['token']);

        return redirect()->route('cbt.attempts.take', $attempt->id);
    }

    public function takeExam(Request $request, CbtExamAttempt $attempt): Response|RedirectResponse
    {
        $user = $request->user();
        $student = Student::where('user_id', $user?->id)->first();

        if (($student && $attempt->student_id !== $student->id) || (!$student && !$user?->hasAnyRole(['Superadmin', 'Admin']))) {
            abort(403, 'Anda tidak berhak mengakses lembar ujian siswa lain.');
        }

        if ($attempt->status !== 'ongoing') {
            return redirect()->route('cbt.index')->with('info', 'Sesi ujian Anda telah selesai dikumpulkan.');
        }

        $exam = CbtExam::with(['subject:id,name,code', 'questions'])->findOrFail($attempt->cbt_exam_id);
        $questionsMap = $exam->questions->keyBy('id');

        $orderedQuestions = collect($attempt->question_order ?: $exam->questions->pluck('id')->all())
            ->map(function ($qId) use ($questionsMap, $exam) {
                /** @var CbtQuestion|null $q */
                $q = $questionsMap->get($qId);
                if (!$q) {
                    return null;
                }
                $opts = is_array($q->options) ? $q->options : [];
                if ($exam->randomize_options && in_array($q->question_type, ['multiple_choice', 'multiple_answer'], true)) {
                    shuffle($opts);
                }
                return [
                    'id' => $q->id,
                    'question_type' => $q->question_type,
                    'question_text' => $q->question_text,
                    'options' => $opts,
                    'points' => (float) $q->points,
                ];
            })
            ->filter()
            ->values()
            ->all();

        $existingAnswers = $attempt->answers()->pluck('answer_value', 'cbt_question_id')->all();

        return Inertia::render('Cbt/TakeExam', [
            'exam' => [
                'id' => $exam->id,
                'title' => $exam->title,
                'subject_name' => $exam->subject?->name ?? '-',
                'duration_minutes' => $exam->duration_minutes,
                'max_tab_switches' => $exam->max_tab_switches,
                'require_fullscreen' => $exam->require_fullscreen,
            ],
            'attempt' => [
                'id' => $attempt->id,
                'started_at' => $attempt->started_at?->toIso8601String(),
                'expires_at' => $attempt->expires_at?->toIso8601String(),
                'remaining_seconds' => max(0, (int) now()->diffInSeconds($attempt->expires_at, false)),
                'tab_switch_count' => $attempt->tab_switch_count,
                'status' => $attempt->status,
            ],
            'questions' => $orderedQuestions,
            'savedAnswers' => $existingAnswers,
        ]);
    }

    public function submitAttempt(SubmitCbtAttemptRequest $request, CbtExamAttempt $attempt): RedirectResponse
    {
        $user = $request->user();
        $student = Student::where('user_id', $user?->id)->first();
        if (($student && $attempt->student_id !== $student->id) || (!$student && !$user?->hasAnyRole(['Superadmin', 'Admin']))) {
            abort(403, 'Akses ditolak.');
        }

        $validated = $request->validated();

        $updated = $this->cbtService->submitAttempt($attempt, $validated['answers'] ?? []);

        return redirect()->route('cbt.index')->with(
            'success',
            "Ujian selesai dikumpulkan! Skor objektif Anda: {$updated->objective_score} (Nilai Akhir Sementara: {$updated->final_score})."
        );
    }

    public function saveAnswer(SaveCbtAnswerRequest $request, CbtExamAttempt $attempt): JsonResponse
    {
        $user = $request->user();
        $student = Student::where('user_id', $user?->id)->first();
        if (($student && $attempt->student_id !== $student->id) || (!$student && !$user?->hasAnyRole(['Superadmin', 'Admin']))) {
            abort(403, 'Akses ditolak.');
        }

        $validated = $request->validated();

        $saved = $this->cbtService->saveSingleAnswer(
            $attempt,
            (int) $validated['cbt_question_id'],
            $validated['answer_value'] ?? null
        );

        return response()->json([
            'success' => true,
            'answer' => $saved,
        ]);
    }

    public function logViolation(LogCbtViolationRequest $request, CbtExamAttempt $attempt): RedirectResponse
    {
        $user = $request->user();
        $student = Student::where('user_id', $user?->id)->first();
        if (($student && $attempt->student_id !== $student->id) || (!$student && !$user?->hasAnyRole(['Superadmin', 'Admin']))) {
            abort(403, 'Akses ditolak.');
        }

        $validated = $request->validated();

        $updated = $this->cbtService->logViolation(
            $attempt,
            $validated['violation_type'],
            $validated['details'] ?? null
        );

        if ($updated->status === 'disqualified') {
            return redirect()->route('cbt.index')->with(
                'error',
                'Ujian Anda dikunci otomatis karena melewati batas maksimal perpindahan tab / keluar layar penuh.'
            );
        }

        return redirect()->back()->with(
            'warning',
            "Peringatan Anti-Curang: Terdeteksi perpindahan tab/layar ({$updated->tab_switch_count}x)."
        );
    }

    public function gradeEssay(GradeCbtEssayRequest $request, CbtExamAttempt $attempt): RedirectResponse
    {
        $validated = $request->validated();

        $updated = $this->cbtService->gradeEssayAnswers($attempt, $validated['grades']);

        return redirect()->back()->with(
            'success',
            "Koreksi esai berhasil disimpan. Nilai akhir siswa menjadi {$updated->final_score} dan telah disinkronkan ke Buku Nilai."
        );
    }

    public function syncGradebook(CbtExam $exam): RedirectResponse
    {
        $count = $this->cbtService->syncAllAttemptsToGradebook($exam);

        return redirect()->back()->with('success', "{$count} nilai peserta CBT berhasil disinkronkan ke Buku Nilai.");
    }
}

