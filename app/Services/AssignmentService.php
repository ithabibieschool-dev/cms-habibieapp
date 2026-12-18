<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\Assignment;
use App\Models\AssignmentSubmission;
use App\Models\Semester;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class AssignmentService
{
    /**
     * Get paginated assignments with statistics and filters.
     */
    public function getAssignments(array $filters = [], int $perPage = 12): LengthAwarePaginator
    {
        $query = Assignment::with([
            'subject',
            'schoolClass.gradeLevel',
            'gradeLevel',
            'teacher',
        ])
        ->withCount([
            'submissions as total_submissions',
            'submissions as graded_submissions' => function (Builder $q) {
                $q->where('status', 'graded');
            },
        ])
        ->latest('due_date');

        // Jika pengguna adalah siswa, batasi tugas sesuai kelas dan tingkatannya saja
        $currentUser = auth()->user();
        if ($currentUser && $currentUser->hasRole('Siswa')) {
            $student = \App\Models\Student::with('currentClass')->where('user_id', $currentUser->id)->first();
            if ($student) {
                $query->where(function (Builder $q) {
                    $q->where('status', 'published')
                      ->orWhereNull('status');
                });
                app(AcademicPlacementService::class)->applyStudentPlacementFilter($query, $student);
            }
        }

        // Jika pengguna adalah Guru yang dibatasi, batasi tugas hanya pada yang dia ajar atau buat
        if ($currentUser && $currentUser->isRestrictedTeacher()) {
            $employee = $currentUser->employee;
            if ($employee) {
                $allowedClassIds = $employee->getAuthorizedClassIds();
                $allowedSubjectIds = $employee->getAuthorizedSubjectIds();
                $teacherIds = array_values(array_unique(array_filter([$currentUser->id, $employee->id])));

                $query->where(function (Builder $q) use ($teacherIds, $allowedClassIds, $allowedSubjectIds) {
                    $q->whereIn('teacher_id', $teacherIds)
                      ->orWhere(function (Builder $sub) use ($allowedClassIds, $allowedSubjectIds) {
                          $sub->whereIn('school_class_id', $allowedClassIds)
                              ->whereIn('subject_id', $allowedSubjectIds);
                      });
                });
            }
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('instructions', 'like', "%{$search}%")
                  ->orWhereHas('subject', function (Builder $sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%")
                         ->orWhere('code', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['subject_id'])) {
            $query->where('subject_id', (int) $filters['subject_id']);
        }

        if (!empty($filters['school_class_id'])) {
            $query->where('school_class_id', (int) $filters['school_class_id']);
        }

        if (!empty($filters['status']) && in_array($filters['status'], ['draft', 'published', 'closed'])) {
            $query->where('status', $filters['status']);
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Get summary statistics for assignments.
     */
    public function getStats(?int $subjectId = null, ?int $teacherEmployeeId = null): array
    {
        $query = Assignment::query();
        if ($subjectId) {
            $query->where('subject_id', $subjectId);
        }

        if ($teacherEmployeeId) {
            $employee = \App\Models\Employee::find($teacherEmployeeId);
            if ($employee) {
                $allowedClassIds = $employee->getAuthorizedClassIds();
                $allowedSubjectIds = $employee->getAuthorizedSubjectIds();
                $teacherIds = array_values(array_unique(array_filter([$employee->user_id, $teacherEmployeeId])));

                $query->where(function (Builder $q) use ($teacherIds, $allowedClassIds, $allowedSubjectIds) {
                    $q->whereIn('teacher_id', $teacherIds)
                      ->orWhere(function (Builder $sub) use ($allowedClassIds, $allowedSubjectIds) {
                          $sub->whereIn('school_class_id', $allowedClassIds)
                              ->whereIn('subject_id', $allowedSubjectIds);
                      });
                });
            }
        }

        $assignmentStats = (clone $query)->toBase()
            ->selectRaw("
                COUNT(*) as total,
                COUNT(CASE WHEN status = 'published' THEN 1 END) as published,
                COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed
            ")
            ->first();

        $totalAssignments = (int) ($assignmentStats->total ?? 0);
        $publishedCount = (int) ($assignmentStats->published ?? 0);
        $closedCount = (int) ($assignmentStats->closed ?? 0);

        $ungradedSubmissions = AssignmentSubmission::whereHas('assignment', function ($q) use ($subjectId, $teacherEmployeeId) {
            if ($subjectId) {
                $q->where('subject_id', $subjectId);
            }
            if ($teacherEmployeeId) {
                $q->where('teacher_id', $teacherEmployeeId);
            }
        })->whereIn('status', ['submitted', 'late'])->count();

        return [
            'total' => $totalAssignments,
            'published' => $publishedCount,
            'closed' => $closedCount,
            'ungraded_submissions' => $ungradedSubmissions,
        ];
    }

    /**
     * Create a new assignment.
     */
    public function createAssignment(array $data, ?UploadedFile $attachment, int $userId): Assignment
    {
        $activeYear = AcademicYear::where('is_active', true)->first();
        $activeSemester = Semester::where('is_active', true)->first();

        $attachmentPath = null;
        $attachmentName = null;

        if ($attachment && $attachment->isValid()) {
            $attachmentName = $attachment->getClientOriginalName();
            $attachmentPath = $attachment->store('assignments', 'public');
        }

        return Assignment::create([
            'subject_id' => $data['subject_id'],
            'school_class_id' => !empty($data['school_class_id']) ? $data['school_class_id'] : null,
            'grade_level_id' => !empty($data['grade_level_id']) ? $data['grade_level_id'] : null,
            'teacher_id' => $userId,
            'academic_year_id' => $data['academic_year_id'] ?? $activeYear?->id,
            'semester_id' => $data['semester_id'] ?? $activeSemester?->id,
            'title' => $data['title'],
            'instructions' => $data['instructions'] ?? null,
            'submission_type' => $data['submission_type'] ?? 'both',
            'due_date' => $data['due_date'],
            'max_score' => (int) ($data['max_score'] ?? 100),
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'status' => $data['status'] ?? 'published',
        ]);
    }

    /**
     * Update an assignment.
     */
    public function updateAssignment(Assignment $assignment, array $data, ?UploadedFile $attachment): Assignment
    {
        $attachmentPath = $assignment->attachment_path;
        $attachmentName = $assignment->attachment_name;

        if ($attachment && $attachment->isValid()) {
            if ($assignment->attachment_path && Storage::disk('public')->exists($assignment->attachment_path)) {
                Storage::disk('public')->delete($assignment->attachment_path);
            }
            $attachmentName = $attachment->getClientOriginalName();
            $attachmentPath = $attachment->store('assignments', 'public');
        }

        $assignment->update([
            'subject_id' => $data['subject_id'] ?? $assignment->subject_id,
            'school_class_id' => array_key_exists('school_class_id', $data) ? ($data['school_class_id'] ?: null) : $assignment->school_class_id,
            'grade_level_id' => array_key_exists('grade_level_id', $data) ? ($data['grade_level_id'] ?: null) : $assignment->grade_level_id,
            'title' => $data['title'] ?? $assignment->title,
            'instructions' => $data['instructions'] ?? $assignment->instructions,
            'submission_type' => $data['submission_type'] ?? $assignment->submission_type,
            'due_date' => $data['due_date'] ?? $assignment->due_date,
            'max_score' => isset($data['max_score']) ? (int) $data['max_score'] : $assignment->max_score,
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'status' => $data['status'] ?? $assignment->status,
        ]);

        return $assignment;
    }

    /**
     * Delete an assignment and all attachments.
     */
    public function deleteAssignment(Assignment $assignment): bool
    {
        if ($assignment->attachment_path && Storage::disk('public')->exists($assignment->attachment_path)) {
            Storage::disk('public')->delete($assignment->attachment_path);
        }

        foreach ($assignment->submissions as $sub) {
            if ($sub->file_path && Storage::disk('public')->exists($sub->file_path)) {
                Storage::disk('public')->delete($sub->file_path);
            }
        }

        return (bool) $assignment->delete();
    }

    /**
     * Grade a student's submission.
     */
    public function gradeSubmission(AssignmentSubmission $submission, float $score, ?string $feedback, int $graderId): AssignmentSubmission
    {
        $submission->update([
            'score' => $score,
            'feedback' => $feedback,
            'status' => 'graded',
            'graded_at' => now(),
            'graded_by' => $graderId,
        ]);

        return $submission;
    }

    /**
     * Submit an assignment for a student.
     */
    public function submitAssignment(Assignment $assignment, int $studentId, array $data, ?UploadedFile $file): AssignmentSubmission
    {
        $isLate = now()->isAfter($assignment->due_date);
        $status = $isLate ? 'late' : 'submitted';

        $filePath = null;
        $fileName = null;
        $fileSize = null;

        if ($file && $file->isValid()) {
            $fileName = $file->getClientOriginalName();
            $fileSize = $file->getSize();
            $filePath = $file->store('submissions', 'public');
        }

        return AssignmentSubmission::updateOrCreate(
            [
                'assignment_id' => $assignment->id,
                'student_id' => $studentId,
            ],
            [
                'submitted_at' => now(),
                'status' => $status,
                'content' => $data['content'] ?? null,
                'file_path' => $filePath,
                'file_name' => $fileName,
                'file_size' => $fileSize,
            ]
        );
    }
}
