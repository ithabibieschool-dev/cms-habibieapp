<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\CounselingRecord;
use App\Models\Student;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class CounselingService
{
    /**
     * Get paginated counseling & discipline records with filters.
     */
    public function getRecords(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = CounselingRecord::with([
            'student.currentClass.gradeLevel',
            'reporter',
            'academicYear',
        ])->latest('incident_date');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('category', 'like', "%{$search}%")
                  ->orWhere('action_taken', 'like', "%{$search}%")
                  ->orWhereHas('student', function (Builder $sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%")
                         ->orWhere('nisn', 'like', "%{$search}%")
                         ->orWhere('nis', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['type']) && in_array($filters['type'], ['pelanggaran', 'prestasi', 'konseling'])) {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['status']) && in_array($filters['status'], ['terbuka', 'dalam_proses', 'selesai'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['student_id'])) {
            $query->where('student_id', (int) $filters['student_id']);
        }

        if (!empty($filters['academic_year_id'])) {
            $query->where('academic_year_id', (int) $filters['academic_year_id']);
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Get dashboard summary statistics for counseling & discipline.
     */
    public function getDashboardStats(?int $academicYearId = null): array
    {
        $query = CounselingRecord::query();
        if ($academicYearId) {
            $query->where('academic_year_id', $academicYearId);
        }

        $statsAggregates = (clone $query)->toBase()
            ->selectRaw("
                COUNT(CASE WHEN type = 'pelanggaran' THEN 1 END) as total_violations,
                COUNT(CASE WHEN type = 'prestasi' THEN 1 END) as total_achievements,
                COUNT(CASE WHEN type = 'konseling' THEN 1 END) as total_counseling,
                COUNT(CASE WHEN status IN ('terbuka', 'dalam_proses') THEN 1 END) as active_cases
            ")
            ->first();

        $totalViolations = (int) ($statsAggregates->total_violations ?? 0);
        $totalAchievements = (int) ($statsAggregates->total_achievements ?? 0);
        $totalCounseling = (int) ($statsAggregates->total_counseling ?? 0);
        $activeCases = (int) ($statsAggregates->active_cases ?? 0);

        // Top siswa dengan pelanggaran terbanyak
        $studentsWithViolations = Student::whereHas('counselingRecords', function ($q) use ($academicYearId) {
            $q->where('type', 'pelanggaran');
            if ($academicYearId) {
                $q->where('academic_year_id', $academicYearId);
            }
        })
        ->withCount(['counselingRecords as violations_count' => function ($q) use ($academicYearId) {
            $q->where('type', 'pelanggaran');
            if ($academicYearId) {
                $q->where('academic_year_id', $academicYearId);
            }
        }])
        ->withSum(['counselingRecords as violation_points' => function ($q) use ($academicYearId) {
            $q->where('type', 'pelanggaran');
            if ($academicYearId) {
                $q->where('academic_year_id', $academicYearId);
            }
        }], 'points')
        ->orderByDesc('violation_points')
        ->take(5)
        ->get(['id', 'name', 'nisn', 'current_class_id']);

        return [
            'total_violations' => $totalViolations,
            'total_achievements' => $totalAchievements,
            'total_counseling' => $totalCounseling,
            'active_cases' => $activeCases,
            'top_attention_students' => $studentsWithViolations,
        ];
    }

    /**
     * Get comprehensive discipline and counseling summary for a student.
     */
    public function getStudentDisciplineSummary(int $studentId): array
    {
        $student = Student::with([
            'currentClass',
            'counselingRecords' => fn ($q) => $q->with('reporter')->orderByDesc('incident_date'),
        ])->findOrFail($studentId);

        $pointsByType = CounselingRecord::where('student_id', $studentId)
            ->selectRaw('type, COALESCE(SUM(points), 0) as total_points')
            ->groupBy('type')
            ->pluck('total_points', 'type');

        $violationPoints = (int) ($pointsByType['pelanggaran'] ?? 0);
        $achievementPoints = (int) ($pointsByType['prestasi'] ?? 0);

        // Skor Kedisiplinan Awal adalah 100, dikurangi pelanggaran, ditambah prestasi
        $disciplineScore = max(0, 100 - $violationPoints + $achievementPoints);

        return [
            'student' => $student,
            'discipline_score' => $disciplineScore,
            'violation_points' => $violationPoints,
            'achievement_points' => $achievementPoints,
            'records' => $student->counselingRecords->values(),
        ];
    }

    /**
     * Create a new counseling / discipline record.
     */
    public function createRecord(array $data, int $reporterId): CounselingRecord
    {
        $activeYear = AcademicYear::where('is_active', true)->first();

        return CounselingRecord::create([
            'student_id' => $data['student_id'],
            'academic_year_id' => $data['academic_year_id'] ?? $activeYear?->id,
            'reporter_id' => $reporterId,
            'type' => $data['type'],
            'category' => $data['category'],
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'points' => (int) ($data['points'] ?? 0),
            'action_taken' => $data['action_taken'] ?? null,
            'follow_up_notes' => $data['follow_up_notes'] ?? null,
            'status' => $data['status'] ?? 'selesai',
            'is_confidential' => (bool) ($data['is_confidential'] ?? false),
            'incident_date' => $data['incident_date'] ?? now()->toDateString(),
        ]);
    }

    /**
     * Update an existing record.
     */
    public function updateRecord(CounselingRecord $record, array $data): CounselingRecord
    {
        $record->update([
            'student_id' => $data['student_id'] ?? $record->student_id,
            'academic_year_id' => $data['academic_year_id'] ?? $record->academic_year_id,
            'type' => $data['type'] ?? $record->type,
            'category' => $data['category'] ?? $record->category,
            'title' => $data['title'] ?? $record->title,
            'description' => $data['description'] ?? $record->description,
            'points' => isset($data['points']) ? (int) $data['points'] : $record->points,
            'action_taken' => $data['action_taken'] ?? $record->action_taken,
            'follow_up_notes' => $data['follow_up_notes'] ?? $record->follow_up_notes,
            'status' => $data['status'] ?? $record->status,
            'is_confidential' => isset($data['is_confidential']) ? (bool) $data['is_confidential'] : $record->is_confidential,
            'incident_date' => $data['incident_date'] ?? $record->incident_date,
        ]);

        return $record;
    }

    /**
     * Delete a record.
     */
    public function deleteRecord(CounselingRecord $record): bool
    {
        return (bool) $record->delete();
    }
}
