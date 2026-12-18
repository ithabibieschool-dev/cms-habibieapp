<?php

namespace App\Http\Controllers;

use App\Http\Requests\GradeSubmissionRequest;
use App\Http\Requests\StoreAssignmentRequest;
use App\Http\Requests\SubmitAssignmentRequest;
use App\Http\Requests\UpdateAssignmentRequest;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\GradeLevel;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\Subject;
use App\Services\AssignmentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AssignmentController extends Controller
{
    public function __construct(
        protected AssignmentService $assignmentService
    ) {}

    /**
     * Display a listing of assignments.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isRestricted = $user?->isRestrictedTeacher();
        $employee = $isRestricted ? $user->employee : null;

        $filters = [
            'search' => $request->query('search'),
            'subject_id' => $request->query('subject_id'),
            'school_class_id' => $request->query('school_class_id'),
            'status' => $request->query('status'),
        ];

        $assignments = $this->assignmentService->getAssignments($filters);
        $stats = $this->assignmentService->getStats(
            $filters['subject_id'] ? (int) $filters['subject_id'] : null,
            $employee?->id
        );

        $subjectQuery = Subject::where('is_active', true)->orderBy('name');
        $classQuery = SchoolClass::with('gradeLevel')->orderBy('name');

        if ($isRestricted && $employee) {
            $allowedClassIds = $employee->getAuthorizedClassIds();
            $allowedSubjectIds = $employee->getAuthorizedSubjectIds();

            $subjectQuery->whereIn('id', $allowedSubjectIds);
            $classQuery->whereIn('id', $allowedClassIds);
        }

        $subjects = $subjectQuery->get(['id', 'name', 'code']);
        $gradeLevels = GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']);
        $classes = $classQuery->get(['id', 'name', 'grade_level_id']);

        return Inertia::render('LMS/Assignment/Index', [
            'assignments' => $assignments,
            'stats' => $stats,
            'subjects' => $subjects,
            'gradeLevels' => $gradeLevels,
            'classes' => $classes,
            'filters' => $filters,
        ]);
    }

    /**
     * Store a newly created assignment in storage.
     */
    public function store(StoreAssignmentRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            $classId = !empty($validated['school_class_id']) ? (int) $validated['school_class_id'] : null;
            $subjectId = (int) $validated['subject_id'];

            $isAllowed = false;
            if ($employee) {
                if ($classId) {
                    $isAllowed = $employee->canTeachSubjectInClass($classId, $subjectId);
                } else {
                    $isAllowed = in_array($subjectId, $employee->getAuthorizedSubjectIds(), true);
                }
            }

            if (!$isAllowed) {
                abort(403, 'Anda hanya dapat membuat tugas untuk rombel dan mata pelajaran yang Anda ajar.');
            }
        }

        $this->assignmentService->createAssignment(
            $validated,
            $request->file('attachment'),
            $user->id
        );

        return redirect()->back()->with('success', 'Tugas belajar berhasil diterbitkan.');
    }

    /**
     * Display the specified assignment and its submissions.
     */
    public function show(Request $request, Assignment $assignment): Response
    {
        $user = $request->user();
        $isStudentOnly = $user && $user->hasRole('Siswa') && !$user->hasAnyPermission(['lms.assignments.manage', 'lms.assignments.grade']);

        if ($isStudentOnly) {
            $ownStudentId = Student::where('user_id', $user->id)->value('id') ?? 0;
            $assignment->load([
                'subject',
                'schoolClass.gradeLevel',
                'gradeLevel',
                'teacher',
                'submissions' => fn ($q) => $q->where('student_id', $ownStudentId)->with(['student.currentClass', 'grader']),
            ]);
        } else {
            $assignment->load([
                'subject',
                'schoolClass.gradeLevel',
                'gradeLevel',
                'teacher',
                'submissions.student.currentClass',
                'submissions.grader',
            ]);
        }

        return Inertia::render('LMS/Assignment/Show', [
            'assignment' => $assignment,
        ]);
    }

    /**
     * Update the specified assignment in storage.
     */
    public function update(UpdateAssignmentRequest $request, Assignment $assignment): RedirectResponse
    {
        $user = $request->user();
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            $isOwnerOrTeacher = false;
            if ($employee) {
                if ($assignment->teacher_id === $employee->id) {
                    $isOwnerOrTeacher = true;
                } elseif ($assignment->school_class_id && $assignment->subject_id) {
                    $isOwnerOrTeacher = $employee->canTeachSubjectInClass((int) $assignment->school_class_id, (int) $assignment->subject_id);
                }
            }

            if (!$isOwnerOrTeacher) {
                abort(403, 'Anda tidak memiliki hak akses untuk mengubah tugas ini.');
            }
        }

        $this->assignmentService->updateAssignment(
            $assignment,
            $request->validated(),
            $request->file('attachment')
        );

        return redirect()->back()->with('success', 'Tugas belajar berhasil diperbarui.');
    }

    /**
     * Remove the specified assignment from storage.
     */
    public function destroy(Assignment $assignment): RedirectResponse
    {
        $user = auth()->user();
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            $isOwnerOrTeacher = false;
            if ($employee) {
                if ($assignment->teacher_id === $employee->id) {
                    $isOwnerOrTeacher = true;
                } elseif ($assignment->school_class_id && $assignment->subject_id) {
                    $isOwnerOrTeacher = $employee->canTeachSubjectInClass((int) $assignment->school_class_id, (int) $assignment->subject_id);
                }
            }

            if (!$isOwnerOrTeacher) {
                abort(403, 'Anda tidak memiliki hak akses untuk menghapus tugas ini.');
            }
        }

        $this->assignmentService->deleteAssignment($assignment);

        return redirect()->back()->with('success', 'Tugas belajar berhasil dihapus.');
    }

    /**
     * Grade a student submission.
     */
    public function gradeSubmission(GradeSubmissionRequest $request, AssignmentSubmission $submission): RedirectResponse
    {
        $user = $request->user();
        if ($user?->isRestrictedTeacher()) {
            $employee = $user->employee;
            $assignment = $submission->assignment;
            $isAuthorized = false;

            if ($employee) {
                if ($assignment->teacher_id === $employee->id) {
                    $isAuthorized = true;
                } elseif ($assignment->school_class_id && $assignment->subject_id) {
                    $isAuthorized = $employee->canTeachSubjectInClass((int) $assignment->school_class_id, (int) $assignment->subject_id);
                }
            }

            if (!$isAuthorized) {
                abort(403, 'Anda hanya berhak mengoreksi tugas dari kelas dan mata pelajaran yang Anda ajar.');
            }
        }

        $this->assignmentService->gradeSubmission(
            $submission,
            (float) $request->score,
            $request->feedback,
            $user->id
        );

        return redirect()->back()->with('success', 'Nilai dan feedback evaluasi berhasil disimpan.');
    }

    /**
     * Submit student work for the specified assignment.
     */
    public function submit(SubmitAssignmentRequest $request, Assignment $assignment): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $studentId = (int) $validated['student_id'];
        if ($user && $user->hasRole('Siswa')) {
            $ownStudentId = Student::where('user_id', $user->id)->first()?->id;
            if ($ownStudentId && $ownStudentId !== $studentId) {
                abort(403, 'Anda hanya dapat mengumpulkan tugas untuk akun Anda sendiri.');
            }
            $studentId = $ownStudentId ?? $studentId;
        }

        $this->assignmentService->submitAssignment(
            $assignment,
            $studentId,
            $validated,
            $request->file('file')
        );

        return redirect()->back()->with('success', 'Tugas berhasil dikumpulkan.');
    }

    /**
     * Download the submission attachment file.
     */
    public function downloadSubmission(Request $request, AssignmentSubmission $submission)
    {
        $user = $request->user();
        $canManageOrGrade = $user && $user->hasAnyPermission(['lms.assignments.manage', 'lms.assignments.grade']);
        $isOwner = $user && $submission->student?->user_id === $user->id;

        if (!$canManageOrGrade && !$isOwner) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengunduh berkas tugas ini.');
        }

        if (!$submission->file_path) {
            abort(404, 'Lampiran tugas tidak ditemukan.');
        }

        if (\Illuminate\Support\Facades\Storage::disk('public')->exists($submission->file_path)) {
            return \Illuminate\Support\Facades\Storage::disk('public')->download(
                $submission->file_path,
                $submission->file_name ?? basename($submission->file_path)
            );
        }

        abort(404, 'Berkas submission tidak ditemukan di server.');
    }
}
