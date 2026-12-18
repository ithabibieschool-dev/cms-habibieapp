<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\AspirationBox;
use App\Models\Employee;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\TeacherEvaluation;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class SurveyAspirationService
{
    /**
     * Get dashboard and analytics data for Teacher Survey & Evaluations.
     */
    public function getTeacherSurveyDashboardData(?int $semesterId = null, ?int $employeeId = null, ?User $currentUser = null): array
    {
        $semesters = Semester::orderByDesc('start_date')->get();
        $activeSemester = $semesterId ? $semesters->firstWhere('id', $semesterId) : $semesters->firstWhere('is_active', true) ?? $semesters->first();
        $currentSemesterId = $activeSemester?->id;

        // Query evaluasi per semester
        $evalQuery = TeacherEvaluation::with(['employee:id,name,nip', 'student:id,name,nis'])
            ->when($currentSemesterId, fn ($q) => $q->where('semester_id', $currentSemesterId))
            ->when($employeeId, fn ($q) => $q->where('employee_id', $employeeId));

        $evaluations = (clone $evalQuery)
            ->latest()
            ->limit(100)
            ->get();

        // Agregasi rerata per guru
        $teacherStats = Employee::where('is_active', true)
            ->where(function ($q) {
                $q->where('type', 'guru')->orWhereNull('type');
            })
            ->withCount(['teacherEvaluations as total_evaluations' => function ($q) use ($currentSemesterId) {
                if ($currentSemesterId) {
                    $q->where('semester_id', $currentSemesterId);
                }
            }])
            ->withAvg(['teacherEvaluations as avg_score' => function ($q) use ($currentSemesterId) {
                if ($currentSemesterId) {
                    $q->where('semester_id', $currentSemesterId);
                }
            }], 'average_score')
            ->orderByDesc('avg_score')
            ->get(['id', 'name', 'nip', 'type']);

        // Jika user adalah siswa atau orang tua, siapkan daftar guru yang mengajar di kelasnya
        $myTeachers = [];
        $student = null;

        if ($currentUser) {
            if ($currentUser->hasRole('Siswa')) {
                $student = Student::where('user_id', $currentUser->id)->first();
            } elseif ($currentUser->hasRole('Orang Tua')) {
                $student = $currentUser->students()->first();
            }

            if ($student && $student->current_class_id) {
                $schoolClass = SchoolClass::with('homeroomTeacher:id,name,nip')->find($student->current_class_id);
                $teacherIds = [];

                if ($schoolClass?->homeroomTeacher) {
                    $teacherIds[] = $schoolClass->homeroomTeacher->id;
                }

                // Ambil guru mata pelajaran dari jadwal kelas ini
                $scheduleTeacherIds = Schedule::where('school_class_id', $student->current_class_id)
                    ->where('is_active', true)
                    ->pluck('employee_id')
                    ->filter()
                    ->all();

                $allTeacherIds = array_unique(array_merge($teacherIds, $scheduleTeacherIds));

                if (!empty($allTeacherIds)) {
                    $evaluatedTeacherIds = TeacherEvaluation::where('semester_id', $currentSemesterId)
                        ->when($currentUser->hasRole('Siswa'), fn ($q) => $q->where('student_id', $student->id))
                        ->when($currentUser->hasRole('Orang Tua'), fn ($q) => $q->where('parent_user_id', $currentUser->id))
                        ->pluck('employee_id')
                        ->all();

                    $myTeachers = Employee::whereIn('id', $allTeacherIds)
                        ->get(['id', 'name', 'nip'])
                        ->map(fn ($emp) => [
                            'id' => $emp->id,
                            'name' => $emp->name,
                            'nip' => $emp->nip,
                            'already_evaluated' => in_array($emp->id, $evaluatedTeacherIds),
                        ]);
                }
            }
        }

        $overallAverage = round((float) TeacherEvaluation::when($currentSemesterId, fn ($q) => $q->where('semester_id', $currentSemesterId))->avg('average_score'), 2);
        $totalResponses = (int) TeacherEvaluation::when($currentSemesterId, fn ($q) => $q->where('semester_id', $currentSemesterId))->count();

        return [
            'semesters' => $semesters,
            'activeSemester' => $activeSemester,
            'teacherStats' => $teacherStats,
            'evaluations' => $evaluations,
            'myTeachers' => $myTeachers,
            'currentStudent' => $student ? ['id' => $student->id, 'name' => $student->name] : null,
            'stats' => [
                'overall_average' => $overallAverage,
                'total_responses' => $totalResponses,
                'total_evaluated_teachers' => $teacherStats->where('total_evaluations', '>', 0)->count(),
            ],
        ];
    }

    /**
     * Submit a teacher evaluation and prevent duplicates in the same semester.
     */
    public function storeTeacherEvaluation(array $data, ?User $user = null): TeacherEvaluation
    {
        $employeeId = (int) $data['employee_id'];
        $semesterId = !empty($data['semester_id']) ? (int) $data['semester_id'] : null;

        if (!$semesterId) {
            $semesterId = Semester::where('is_active', true)->value('id') ?? Semester::latest('id')->value('id');
        }

        $evaluatorType = $data['evaluator_type'] ?? 'student';
        $studentId = !empty($data['student_id']) ? (int) $data['student_id'] : null;
        $parentUserId = !empty($data['parent_user_id']) ? (int) $data['parent_user_id'] : null;

        if ($user) {
            if ($evaluatorType === 'student' && !$studentId) {
                $studentId = Student::where('user_id', $user->id)->value('id');
            } elseif ($evaluatorType === 'parent' && !$parentUserId) {
                $parentUserId = $user->id;
            }
        }

        // Cek duplikasi pengisian
        $duplicateQuery = TeacherEvaluation::where('employee_id', $employeeId)
            ->where('semester_id', $semesterId);

        if ($evaluatorType === 'student' && $studentId) {
            $duplicateQuery->where('student_id', $studentId);
        } elseif ($evaluatorType === 'parent' && $parentUserId) {
            $duplicateQuery->where('parent_user_id', $parentUserId);
        }

        if ($duplicateQuery->exists()) {
            throw ValidationException::withMessages([
                'employee_id' => 'Anda telah mengisi evaluasi untuk pengajar ini pada semester yang bersangkutan.',
            ]);
        }

        $clarity = (int) ($data['teaching_clarity_rating'] ?? 5);
        $empathy = (int) ($data['pedagogical_empathy_rating'] ?? 5);
        $responsiveness = (int) ($data['responsiveness_rating'] ?? 5);
        $classroom = (int) ($data['classroom_management_rating'] ?? 5);

        $average = round(($clarity + $empathy + $responsiveness + $classroom) / 4, 2);

        $semester = Semester::find($semesterId);

        return TeacherEvaluation::create([
            'employee_id' => $employeeId,
            'academic_year_id' => $semester?->academic_year_id,
            'semester_id' => $semesterId,
            'evaluator_type' => $evaluatorType,
            'student_id' => $studentId,
            'parent_user_id' => $parentUserId,
            'teaching_clarity_rating' => $clarity,
            'pedagogical_empathy_rating' => $empathy,
            'responsiveness_rating' => $responsiveness,
            'classroom_management_rating' => $classroom,
            'average_score' => $average,
            'feedback_text' => $data['feedback_text'] ?? null,
            'is_anonymous' => (bool) ($data['is_anonymous'] ?? true),
        ]);
    }

    /**
     * Get dashboard data for Aspiration Box tickets.
     */
    public function getAspirationsDashboardData(array $filters = [], ?User $currentUser = null): array
    {
        $query = AspirationBox::with(['responder:id,name'])
            ->when(!empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(!empty($filters['category']), fn ($q) => $q->where('category', $filters['category']));

        // Jika bukan admin/karyawan, hanya tampilkan tiket miliknya atau tiket publik/terselesaikan
        $isStaff = $currentUser && ($currentUser->hasAnyRole(['Superadmin', 'Admin', 'Karyawan', 'Kepala Sekolah', 'Wakil Kurikulum']));

        if (!$isStaff && $currentUser) {
            $query->where('user_id', $currentUser->id);
        }

        $aspirations = $query->latest()->paginate(25);

        $stats = [
            'total' => AspirationBox::count(),
            'pending' => AspirationBox::where('status', 'pending')->count(),
            'in_review' => AspirationBox::where('status', 'in_review')->count(),
            'resolved' => AspirationBox::where('status', 'resolved')->count(),
            'rejected' => AspirationBox::where('status', 'rejected')->count(),
        ];

        return [
            'aspirations' => $aspirations,
            'filters' => $filters,
            'stats' => $stats,
        ];
    }

    /**
     * Submit a new suggestion / complaint ticket to the Aspiration Box.
     */
    public function storeAspiration(array $data, ?UploadedFile $attachment = null, ?User $user = null): AspirationBox
    {
        $ticketNumber = 'ASP-' . now()->format('Ym') . '-' . strtoupper(Str::random(5));
        $isAnonymous = (bool) ($data['is_anonymous'] ?? true);

        $attachmentPath = null;
        if ($attachment) {
            $attachmentPath = $attachment->store('aspiration/attachments', 'local');
        }

        return AspirationBox::create([
            'ticket_number' => $ticketNumber,
            'user_id' => $user?->id,
            'submitter_role' => $data['submitter_role'] ?? 'masyarakat_umum',
            'submitter_name' => $isAnonymous ? null : ($data['submitter_name'] ?? $user?->name),
            'submitter_contact' => $isAnonymous ? null : ($data['submitter_contact'] ?? null),
            'is_anonymous' => $isAnonymous,
            'category' => $data['category'] ?? 'lainnya',
            'subject' => $data['subject'],
            'message' => $data['message'],
            'attachment_path' => $attachmentPath,
            'status' => 'pending',
        ]);
    }

    /**
     * Respond to an aspiration ticket by an authorized school staff / admin.
     */
    public function respondAspiration(AspirationBox $aspiration, array $data, User $responder): AspirationBox
    {
        $aspiration->update([
            'status' => $data['status'] ?? 'in_review',
            'admin_response' => $data['admin_response'] ?? null,
            'responded_by' => $responder->id,
            'responded_at' => now(),
        ]);

        return $aspiration->fresh();
    }

    /**
     * Calculate teacher evaluation score for performance appraisal index.
     */
    public function getTeacherEvaluationSummary(Employee $employee, ?int $semesterId = null): array
    {
        $query = TeacherEvaluation::where('employee_id', $employee->id)
            ->when($semesterId, fn ($q) => $q->where('semester_id', $semesterId));

        $totalEvaluations = (clone $query)->count();
        $averageScore = round((float) (clone $query)->avg('average_score'), 2);
        $avgClarity = round((float) (clone $query)->avg('teaching_clarity_rating'), 2);
        $avgEmpathy = round((float) (clone $query)->avg('pedagogical_empathy_rating'), 2);
        $avgResponsiveness = round((float) (clone $query)->avg('responsiveness_rating'), 2);
        $avgClassroom = round((float) (clone $query)->avg('classroom_management_rating'), 2);

        return [
            'total_evaluations' => $totalEvaluations,
            'average_score' => $averageScore,
            'breakdown' => [
                'clarity' => $avgClarity,
                'empathy' => $avgEmpathy,
                'responsiveness' => $avgResponsiveness,
                'classroom_management' => $avgClassroom,
            ],
        ];
    }
}
