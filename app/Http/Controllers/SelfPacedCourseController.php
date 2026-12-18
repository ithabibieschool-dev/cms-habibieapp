<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCourseRequest;
use App\Http\Requests\StoreCourseTopicRequest;
use App\Http\Requests\ToggleCourseTopicProgressRequest;
use App\Http\Requests\UpdateCourseTopicRequest;
use App\Models\CourseTopic;
use App\Models\GradeLevel;
use App\Models\LearningCourse;
use App\Models\Student;
use App\Models\Subject;
use App\Services\SelfPacedCourseService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SelfPacedCourseController extends Controller
{
    public function __construct(
        protected SelfPacedCourseService $courseService
    ) {}

    /**
     * Display a listing of self-paced learning courses.
     */
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->query('search'),
            'subject_id' => $request->query('subject_id'),
            'target_audience' => $request->query('target_audience'),
        ];

        $courses = $this->courseService->getCourses($filters);
        $stats = $this->courseService->getStats();

        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']);
        $gradeLevels = GradeLevel::orderBy('level_number')->get(['id', 'name', 'level_number']);

        return Inertia::render('LMS/Course/Index', [
            'courses' => $courses,
            'stats' => $stats,
            'subjects' => $subjects,
            'gradeLevels' => $gradeLevels,
            'filters' => $filters,
        ]);
    }

    /**
     * Store a newly created course.
     */
    public function store(StoreCourseRequest $request): RedirectResponse
    {
        $this->courseService->createCourse($request->validated());

        return redirect()->back()->with('success', 'Jalur kursus mandiri berhasil dibuat.');
    }

    /**
     * Display the specified course with its topics and prerequisite progression.
     */
    public function show(Request $request, LearningCourse $course): Response
    {
        $user = $request->user();
        $isStudentOnly = $user && $user->hasRole('Siswa') && !$user->can('lms.self_paced.manage');

        $studentsQuery = Student::where('status', 'aktif')->orderBy('name');
        if ($isStudentOnly) {
            $studentsQuery->where('user_id', $user->id);
        }
        $students = $studentsQuery->get(['id', 'name', 'nisn', 'learning_type', 'current_class_id']);

        if ($isStudentOnly) {
            $selectedStudentId = $students->first()?->id ?? null;
        } else {
            $selectedStudentId = $request->query('student_id')
                ? (int) $request->query('student_id')
                : ($students->first()?->id ?? null);
        }

        $courseData = $this->courseService->getCourseWithStudentProgress(
            $course,
            $selectedStudentId
        );

        return Inertia::render('LMS/Course/Show', [
            'courseData' => $courseData,
            'students' => $students,
            'selectedStudentId' => $selectedStudentId,
        ]);
    }

    /**
     * Update the specified course.
     */
    public function update(StoreCourseRequest $request, LearningCourse $course): RedirectResponse
    {
        $this->courseService->updateCourse($course, $request->validated());

        return redirect()->back()->with('success', 'Informasi kursus mandiri berhasil diperbarui.');
    }

    /**
     * Remove the specified course.
     */
    public function destroy(LearningCourse $course): RedirectResponse
    {
        $this->courseService->deleteCourse($course);

        return redirect()->back()->with('success', 'Kursus mandiri berhasil dihapus.');
    }

    /**
     * Add a topic/module with optional prerequisite to a course.
     */
    public function storeTopic(StoreCourseTopicRequest $request, LearningCourse $course): RedirectResponse
    {
        $this->courseService->createTopic($course, $request->validated());

        return redirect()->back()->with('success', 'Bab materi pembelajaran berhasil ditambahkan ke jalur kursus.');
    }

    /**
     * Update topic details.
     */
    public function updateTopic(UpdateCourseTopicRequest $request, CourseTopic $topic): RedirectResponse
    {
        $this->courseService->updateTopic($topic, $request->validated());

        return redirect()->back()->with('success', 'Bab materi pembelajaran berhasil diperbarui.');
    }

    /**
     * Remove a topic from course.
     */
    public function destroyTopic(CourseTopic $topic): RedirectResponse
    {
        $this->courseService->deleteTopic($topic);

        return redirect()->back()->with('success', 'Bab materi pembelajaran berhasil dihapus.');
    }

    /**
     * Toggle completion status of a topic for a student.
     */
    public function toggleProgress(ToggleCourseTopicProgressRequest $request, CourseTopic $topic): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $studentId = (int) $validated['student_id'];
        if ($user && $user->hasRole('Siswa') && !$user->can('lms.self_paced.manage')) {
            $ownStudentId = Student::where('user_id', $user->id)->value('id');
            if (!$ownStudentId || $ownStudentId !== $studentId) {
                abort(403, 'Anda hanya dapat memperbarui progres belajar Anda sendiri.');
            }
            $studentId = $ownStudentId;
        }

        $this->courseService->toggleTopicCompletion(
            $studentId,
            $topic->id,
            $request->reflection_notes
        );

        return redirect()->back()->with('success', 'Progres penyelesaian bab materi berhasil diperbarui.');
    }
}
