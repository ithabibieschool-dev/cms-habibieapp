<?php

namespace App\Services;

use App\Models\MentoringSession;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class MentoringSessionService
{
    /**
     * Get paginated mentoring sessions with filtering.
     */
    public function getSessions(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = MentoringSession::with([
            'student.currentClass',
            'mentor',
            'academicYear',
        ]);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('student_notes', 'like', "%{$search}%")
                  ->orWhere('mentor_notes', 'like', "%{$search}%")
                  ->orWhereHas('student', function ($sq) use ($search) {
                      $sq->where('name', 'like', "%{$search}%")
                         ->orWhere('nisn', 'like', "%{$search}%");
                  })
                  ->orWhereHas('mentor', function ($mq) use ($search) {
                      $mq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['student_id'])) {
            $query->where('student_id', $filters['student_id']);
        }

        if (!empty($filters['mentor_id'])) {
            $query->where('mentor_id', $filters['mentor_id']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['session_type'])) {
            $query->where('session_type', $filters['session_type']);
        }

        if (!empty($filters['date'])) {
            $query->whereDate('session_date', $filters['date']);
        }

        return $query->orderBy('session_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Get overview statistics for mentoring module.
     */
    public function getStats(): array
    {
        $total = MentoringSession::count();
        $upcoming = MentoringSession::where('status', 'dijadwalkan')
            ->whereDate('session_date', '>=', now()->format('Y-m-d'))
            ->count();
        $completed = MentoringSession::where('status', 'selesai')->count();
        $onlineCount = MentoringSession::where('session_type', 'daring')->count();

        return [
            'total' => $total,
            'upcoming' => $upcoming,
            'completed' => $completed,
            'online_count' => $onlineCount,
        ];
    }

    /**
     * Create a new mentoring consultation session.
     */
    public function createSession(array $data): MentoringSession
    {
        return DB::transaction(function () use ($data) {
            return MentoringSession::create([
                'student_id' => $data['student_id'],
                'mentor_id' => $data['mentor_id'],
                'academic_year_id' => $data['academic_year_id'] ?? null,
                'title' => $data['title'],
                'session_date' => $data['session_date'],
                'start_time' => $data['start_time'],
                'end_time' => $data['end_time'],
                'session_type' => $data['session_type'] ?? 'daring',
                'meeting_link' => $data['meeting_link'] ?? null,
                'location' => $data['location'] ?? null,
                'status' => $data['status'] ?? 'dijadwalkan',
                'student_notes' => $data['student_notes'] ?? null,
                'mentor_notes' => $data['mentor_notes'] ?? null,
                'action_items' => $data['action_items'] ?? null,
            ]);
        });
    }

    /**
     * Update mentoring session schedule or details.
     */
    public function updateSession(MentoringSession $session, array $data): MentoringSession
    {
        $session->update([
            'mentor_id' => $data['mentor_id'] ?? $session->mentor_id,
            'academic_year_id' => array_key_exists('academic_year_id', $data) ? ($data['academic_year_id'] ?: null) : $session->academic_year_id,
            'title' => $data['title'] ?? $session->title,
            'session_date' => $data['session_date'] ?? $session->session_date,
            'start_time' => $data['start_time'] ?? $session->start_time,
            'end_time' => $data['end_time'] ?? $session->end_time,
            'session_type' => $data['session_type'] ?? $session->session_type,
            'meeting_link' => array_key_exists('meeting_link', $data) ? $data['meeting_link'] : $session->meeting_link,
            'location' => array_key_exists('location', $data) ? $data['location'] : $session->location,
            'status' => $data['status'] ?? $session->status,
            'student_notes' => array_key_exists('student_notes', $data) ? $data['student_notes'] : $session->student_notes,
            'mentor_notes' => array_key_exists('mentor_notes', $data) ? $data['mentor_notes'] : $session->mentor_notes,
            'action_items' => array_key_exists('action_items', $data) ? $data['action_items'] : $session->action_items,
        ]);

        return $session;
    }

    /**
     * Delete a mentoring session.
     */
    public function deleteSession(MentoringSession $session): bool
    {
        return (bool) $session->delete();
    }

    /**
     * Save mentor consultation minutes, action items, and mark completed.
     */
    public function saveNotes(MentoringSession $session, array $data): MentoringSession
    {
        $session->update([
            'mentor_notes' => $data['mentor_notes'] ?? $session->mentor_notes,
            'action_items' => $data['action_items'] ?? $session->action_items,
            'status' => $data['status'] ?? 'selesai',
        ]);

        return $session;
    }
}
