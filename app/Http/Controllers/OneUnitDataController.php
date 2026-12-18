<?php

namespace App\Http\Controllers;

use App\Http\Requests\AgreeHsLearningPlanRequest;
use App\Http\Requests\ReviewHsLearningPlanRequest;
use App\Http\Requests\StoreHsEvaluationFeedbackRequest;
use App\Http\Requests\StoreHsEvaluationRequest;
use App\Http\Requests\StoreHsLearningPlanRequest;
use App\Http\Requests\StoreStudentFuturePlanRequest;
use App\Http\Requests\StoreStudentProjectRequest;
use App\Http\Requests\StoreStudentSupportLogRequest;
use App\Http\Requests\UpdateStudentProjectRequest;
use App\Models\AcademicYear;
use App\Models\ExtracurricularMember;
use App\Models\HsEvaluation;
use App\Models\HsLearningPlan;
use App\Models\ParentStudent;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentFuturePlan;
use App\Models\StudentProject;
use App\Models\StudentSupportLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OneUnitDataController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $roles = $user->getRoleNames()->toArray();
        $isStaffOrAdmin = $user->hasAnyRole([
            'Superadmin', 'Admin', 'Leader', 'Divisi IT',
            'Wakil Kepala Sekolah', 'Wakil Kurikulum', 'Kepala Jurusan',
            'Guru', 'Guru Wali Kelas', 'Guru Mata Pelajaran', 'Guru Support', 'Mitra Les',
        ]);
        $isParent = in_array('Orang Tua', $roles) && !$isStaffOrAdmin;
        $isStudent = in_array('Siswa', $roles) && !$isStaffOrAdmin;

        $studentsQuery = Student::with('currentClass:id,name')
            ->where('status', 'aktif')
            ->orderBy('name');

        if ($isStudent) {
            $studentsQuery->where('user_id', $user->id);
        } elseif ($isParent) {
            $childIds = ParentStudent::where('parent_user_id', $user->id)->pluck('student_id');
            $studentsQuery->whereIn('id', $childIds);
        }

        $students = $studentsQuery->get(['id', 'name', 'nis', 'current_class_id', 'learning_type']);
        $selectedStudentId = (int) $request->query('student_id', $students->first()?->id ?? 0);
        $selectedStudent = $students->firstWhere('id', $selectedStudentId) ?? $students->first();

        $plans = [];
        $evaluations = [];
        $futurePlans = [];
        $projects = [];
        $supportLogs = [];
        $partnerActivities = [];

        if ($selectedStudent) {
            $plans = HsLearningPlan::with(['creator:id,name', 'wakasekReviewer:id,name', 'parentConsenter:id,name'])
                ->where('student_id', $selectedStudent->id)
                ->latest()
                ->get();

            $evaluations = HsEvaluation::with(['evaluator:id,name', 'parentResponder:id,name'])
                ->where('student_id', $selectedStudent->id)
                ->latest('evaluation_date')
                ->get();

            $futurePlans = StudentFuturePlan::with('author:id,name')
                ->where('student_id', $selectedStudent->id)
                ->latest()
                ->get();

            $projects = StudentProject::with('mentor:id,name')
                ->where('student_id', $selectedStudent->id)
                ->latest()
                ->get();

            $supportLogsQuery = StudentSupportLog::with('supportTeacher:id,name')
                ->where('student_id', $selectedStudent->id)
                ->latest('observed_at');

            if ($isParent || $isStudent) {
                $supportLogsQuery->where('shared_with_parent', true);
            }
            $supportLogs = $supportLogsQuery->get();

            $partnerActivities = ExtracurricularMember::with(['extracurricular:id,name,category,day_of_week,start_time,end_time'])
                ->where('student_id', $selectedStudent->id)
                ->get();
        }

        return Inertia::render('OneUnitData/Index', [
            'students' => $students,
            'selectedStudent' => $selectedStudent,
            'activeAcademicYear' => AcademicYear::where('is_active', true)->first(['id', 'name']),
            'activeSemester' => Semester::where('is_active', true)->first(['id', 'name']),
            'plans' => $plans,
            'evaluations' => $evaluations,
            'futurePlans' => $futurePlans,
            'projects' => $projects,
            'supportLogs' => $supportLogs,
            'partnerActivities' => $partnerActivities,
            'capabilities' => [
                'can_create_plan' => $user->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kepala Sekolah', 'Wakil Kurikulum', 'Guru', 'Guru Wali Kelas']),
                'can_review_plan' => $user->hasAnyRole(['Superadmin', 'Admin', 'Leader', 'Wakil Kepala Sekolah', 'Wakil Kurikulum']),
                'can_agree_plan' => $user->hasAnyRole(['Superadmin', 'Admin', 'Orang Tua']),
                'can_evaluate' => $user->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kepala Sekolah', 'Guru', 'Guru Wali Kelas', 'Guru Mata Pelajaran', 'Guru Support']),
                'can_parent_feedback' => $user->hasAnyRole(['Superadmin', 'Admin', 'Orang Tua']),
                'can_student_workspace' => $user->hasAnyRole(['Superadmin', 'Admin', 'Siswa', 'Guru', 'Guru Wali Kelas', 'Guru Support']),
                'can_mentor_project' => $user->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kepala Sekolah', 'Guru', 'Guru Wali Kelas', 'Guru Mata Pelajaran', 'Guru Support']),
                'can_support_log' => $user->hasAnyRole(['Superadmin', 'Admin', 'Guru Support', 'Guru Wali Kelas', 'Guru']),
            ],
        ]);
    }

    public function storePlan(StoreHsLearningPlanRequest $request): RedirectResponse
    {
        $this->authorize('create', HsLearningPlan::class);

        $validated = $request->validated();

        HsLearningPlan::create([
            'student_id' => $validated['student_id'],
            'academic_year_id' => AcademicYear::where('is_active', true)->value('id'),
            'semester_id' => Semester::where('is_active', true)->value('id'),
            'created_by' => $request->user()->id,
            'title' => $validated['title'],
            'target_competencies' => $validated['target_competencies'],
            'learning_method' => $validated['learning_method'],
            'singapore_math_cpa_stage' => $validated['singapore_math_cpa_stage'] ?? null,
            'wakasek_status' => $validated['wakasek_status'] ?? 'submitted',
        ]);

        return back()->with('success', 'Rencana belajar (HS Planning) berhasil disimpan.');
    }

    public function reviewPlan(ReviewHsLearningPlanRequest $request, HsLearningPlan $plan): RedirectResponse
    {
        $this->authorize('review', $plan);

        $validated = $request->validated();

        $plan->update([
            'wakasek_status' => $validated['wakasek_status'],
            'wakasek_notes' => $validated['wakasek_notes'] ?? null,
            'wakasek_reviewed_by' => $request->user()->id,
            'wakasek_reviewed_at' => now(),
        ]);

        return back()->with('success', 'Status tinjauan Wakil Kepala Sekolah berhasil diperbarui.');
    }

    public function agreePlan(AgreeHsLearningPlanRequest $request, HsLearningPlan $plan): RedirectResponse
    {
        $this->authorize('agree', $plan);

        $validated = $request->validated();

        $plan->update([
            'parent_agreed' => true,
            'parent_agreed_by' => $request->user()->id,
            'parent_agreement_notes' => $validated['parent_agreement_notes'] ?? 'Disepakati bersama keluarga.',
            'parent_agreed_at' => now(),
        ]);

        return back()->with('success', 'Rencana belajar (HS Planning) telah disepakati oleh Orang Tua.');
    }

    public function storeEvaluation(StoreHsEvaluationRequest $request): RedirectResponse
    {
        $this->authorize('create', HsEvaluation::class);

        $validated = $request->validated();

        HsEvaluation::create([
            ...$validated,
            'evaluated_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Catatan evaluasi belajar & tahap CPA berhasil disimpan.');
    }

    public function parentFeedback(StoreHsEvaluationFeedbackRequest $request, HsEvaluation $evaluation): RedirectResponse
    {
        $this->authorize('parentFeedback', $evaluation);

        $validated = $request->validated();

        $evaluation->update([
            'parent_feedback' => $validated['parent_feedback'],
            'parent_rating' => $validated['parent_rating'] ?? 5,
            'parent_feedback_by' => $request->user()->id,
            'parent_feedback_at' => now(),
        ]);

        return back()->with('success', 'Umpan balik Orang Tua dari rumah (HS Evaluasi) berhasil dikirim.');
    }

    public function storeFuturePlan(StoreStudentFuturePlanRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $student = Student::findOrFail($validated['student_id']);
        $this->authorize('create', [StudentFuturePlan::class, $student]);

        StudentFuturePlan::create([
            ...$validated,
            'user_id' => $request->user()->id,
            'status' => 'active',
        ]);

        return back()->with('success', 'Future & Career Planner berhasil ditambahkan.');
    }

    public function storeProject(StoreStudentProjectRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $student = Student::findOrFail($validated['student_id']);
        $this->authorize('create', [StudentProject::class, $student]);

        StudentProject::create($validated);

        return back()->with('success', 'Proyek baru berhasil ditambahkan ke Project Workspace.');
    }

    public function updateProject(UpdateStudentProjectRequest $request, StudentProject $project): RedirectResponse
    {
        $this->authorize('update', $project);

        $validated = $request->validated();

        $canMentor = $request->user()->hasAnyRole([
            'Superadmin',
            'Admin',
            'Wakil Kepala Sekolah',
            'Guru',
            'Guru Wali Kelas',
            'Guru Mata Pelajaran',
            'Guru Support',
        ]);

        if (!$canMentor) {
            unset($validated['mentor_feedback']);
        }

        $project->update([
            ...$validated,
            'mentor_id' => ($canMentor && $request->filled('mentor_feedback')) ? $request->user()->id : $project->mentor_id,
        ]);

        return back()->with('success', 'Progres proyek berhasil diperbarui.');
    }

    public function storeSupportLog(StoreStudentSupportLogRequest $request): RedirectResponse
    {
        $this->authorize('create', StudentSupportLog::class);

        $validated = $request->validated();

        StudentSupportLog::create([
            ...$validated,
            'support_teacher_id' => $request->user()->id,
            'shared_with_parent' => $validated['shared_with_parent'] ?? true,
        ]);

        return back()->with('success', 'Catatan observasi Guru Support berhasil disimpan.');
    }
}
