<?php

namespace App\Services;

use App\Models\StudentPortfolio;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PortfolioService
{
    /**
     * Get paginated portfolio items with filtering.
     */
    public function getPortfolios(array $filters = [], int $perPage = 9): LengthAwarePaginator
    {
        $query = StudentPortfolio::with([
            'student.currentClass',
            'subject',
            'iepGoal',
            'reviewer',
            'academicYear',
        ]);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhereHas('student', function ($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%")
                         ->orWhere('nisn', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['student_id'])) {
            $query->where('student_id', $filters['student_id']);
        }

        if (!empty($filters['category'])) {
            $query->where('category', $filters['category']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['is_featured']) && $filters['is_featured'] !== '') {
            $query->where('is_featured', filter_var($filters['is_featured'], FILTER_VALIDATE_BOOLEAN));
        }

        return $query->latest('activity_date')->paginate($perPage)->withQueryString();
    }

    /**
     * Get portfolio overview statistics.
     */
    public function getStats(): array
    {
        $total = StudentPortfolio::count();
        $validated = StudentPortfolio::where('status', 'tervalidasi')->count();
        $pending = StudentPortfolio::where('status', 'diserahkan')->count();
        $featured = StudentPortfolio::where('is_featured', true)->count();
        $needsRevision = StudentPortfolio::where('status', 'perlu_revisi')->count();

        return [
            'total' => $total,
            'validated' => $validated,
            'pending' => $pending,
            'featured' => $featured,
            'needs_revision' => $needsRevision,
        ];
    }

    /**
     * Create a new student portfolio entry.
     */
    public function createPortfolio(array $data, ?UploadedFile $file = null): StudentPortfolio
    {
        return DB::transaction(function () use ($data, $file) {
            $mediaPath = null;
            $fileName = null;
            $fileSize = null;

            if ($file && in_array($data['media_type'] ?? 'gambar', ['gambar', 'dokumen'])) {
                $mediaPath = $file->store('portfolios', 'public');
                $fileName = $file->getClientOriginalName();
                $fileSize = (int) round($file->getSize() / 1024);
            }

            return StudentPortfolio::create([
                'student_id' => $data['student_id'],
                'academic_year_id' => $data['academic_year_id'] ?? null,
                'subject_id' => !empty($data['subject_id']) ? $data['subject_id'] : null,
                'iep_goal_id' => !empty($data['iep_goal_id']) ? $data['iep_goal_id'] : null,
                'title' => $data['title'],
                'category' => $data['category'] ?? 'proyek_sains',
                'activity_date' => $data['activity_date'] ?? now()->format('Y-m-d'),
                'description' => $data['description'] ?? null,
                'reflection' => $data['reflection'] ?? null,
                'media_type' => $data['media_type'] ?? 'gambar',
                'media_path' => $mediaPath,
                'media_url' => $data['media_url'] ?? null,
                'file_name' => $fileName,
                'file_size' => $fileSize,
                'status' => $data['status'] ?? 'diserahkan',
                'is_featured' => !empty($data['is_featured']),
            ]);
        });
    }

    /**
     * Update an existing portfolio entry.
     */
    public function updatePortfolio(StudentPortfolio $portfolio, array $data, ?UploadedFile $file = null): StudentPortfolio
    {
        return DB::transaction(function () use ($portfolio, $data, $file) {
            $mediaPath = $portfolio->media_path;
            $fileName = $portfolio->file_name;
            $fileSize = $portfolio->file_size;

            if ($file) {
                if ($portfolio->media_path && Storage::disk('public')->exists($portfolio->media_path)) {
                    Storage::disk('public')->delete($portfolio->media_path);
                }
                $mediaPath = $file->store('portfolios', 'public');
                $fileName = $file->getClientOriginalName();
                $fileSize = (int) round($file->getSize() / 1024);
            }

            $portfolio->update([
                'academic_year_id' => array_key_exists('academic_year_id', $data) ? ($data['academic_year_id'] ?: null) : $portfolio->academic_year_id,
                'subject_id' => array_key_exists('subject_id', $data) ? ($data['subject_id'] ?: null) : $portfolio->subject_id,
                'iep_goal_id' => array_key_exists('iep_goal_id', $data) ? ($data['iep_goal_id'] ?: null) : $portfolio->iep_goal_id,
                'title' => $data['title'] ?? $portfolio->title,
                'category' => $data['category'] ?? $portfolio->category,
                'activity_date' => $data['activity_date'] ?? $portfolio->activity_date,
                'description' => array_key_exists('description', $data) ? $data['description'] : $portfolio->description,
                'reflection' => array_key_exists('reflection', $data) ? $data['reflection'] : $portfolio->reflection,
                'media_type' => $data['media_type'] ?? $portfolio->media_type,
                'media_path' => $mediaPath,
                'media_url' => array_key_exists('media_url', $data) ? $data['media_url'] : $portfolio->media_url,
                'file_name' => $fileName,
                'file_size' => $fileSize,
                'status' => $data['status'] ?? $portfolio->status,
                'is_featured' => isset($data['is_featured']) ? (bool) $data['is_featured'] : $portfolio->is_featured,
            ]);

            return $portfolio;
        });
    }

    /**
     * Delete a portfolio entry and its file.
     */
    public function deletePortfolio(StudentPortfolio $portfolio): bool
    {
        if ($portfolio->media_path && Storage::disk('public')->exists($portfolio->media_path)) {
            Storage::disk('public')->delete($portfolio->media_path);
        }

        return (bool) $portfolio->delete();
    }

    /**
     * Provide teacher validation, feedback, and showcase status.
     */
    public function reviewPortfolio(StudentPortfolio $portfolio, array $data, int $reviewerId): StudentPortfolio
    {
        return DB::transaction(function () use ($portfolio, $data, $reviewerId) {
            $portfolio->update([
                'status' => $data['status'] ?? 'tervalidasi',
                'reviewed_by' => $reviewerId,
                'reviewed_at' => now(),
                'teacher_feedback' => $data['teacher_feedback'] ?? $portfolio->teacher_feedback,
                'is_featured' => isset($data['is_featured']) ? (bool) $data['is_featured'] : $portfolio->is_featured,
            ]);

            // Jika terhubung dengan sasaran IEP dan tervalidasi, tambahkan bukti ke IEP Goal
            if ($portfolio->iep_goal_id && $portfolio->status === 'tervalidasi' && $portfolio->iepGoal) {
                $evidence = $portfolio->iepGoal->evidence_notes ? $portfolio->iepGoal->evidence_notes . "\n" : '';
                $evidence .= "Portofolio Tervalidasi [{$portfolio->activity_date->format('Y-m-d')}]: {$portfolio->title}";
                $portfolio->iepGoal->update([
                    'evidence_notes' => $evidence,
                ]);
            }

            return $portfolio;
        });
    }
}
