<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class AuditLogService
{
    /**
     * Mengambil daftar log audit dengan filter dan pagination.
     */
    public function getLogs(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = AuditLog::with('user:id,name,email')
            ->latest('id');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                    ->orWhere('ip_address', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['action'])) {
            $query->where('action', $filters['action']);
        }

        if (!empty($filters['module'])) {
            $query->where('module', $filters['module']);
        }

        if (!empty($filters['user_id'])) {
            $query->where('user_id', $filters['user_id']);
        }

        if (!empty($filters['date_from'])) {
            $query->whereDate('created_at', '>=', $filters['date_from']);
        }

        if (!empty($filters['date_to'])) {
            $query->whereDate('created_at', '<=', $filters['date_to']);
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Mengambil ringkasan statistik log aktivitas.
     */
    public function getStats(): array
    {
        $today = now()->toDateString();
        $totalLogs = AuditLog::count();
        $todayLogs = AuditLog::whereDate('created_at', $today)->count();
        
        $topAction = AuditLog::selectRaw('action, count(*) as count')
            ->groupBy('action')
            ->orderByDesc('count')
            ->first();

        $topModule = AuditLog::selectRaw('module, count(*) as count')
            ->groupBy('module')
            ->orderByDesc('count')
            ->first();

        return [
            'total_logs' => $totalLogs,
            'today_logs' => $todayLogs,
            'top_action' => $topAction ? $topAction->action : '-',
            'top_module' => $topModule ? $topModule->module : '-',
        ];
    }

    /**
     * Membersihkan log lawas lebih dari N hari.
     */
    public function clearOldLogs(int $days = 90): int
    {
        $cutoffDate = now()->subDays($days);
        $deleted = AuditLog::where('created_at', '<', $cutoffDate)->delete();

        AuditLog::record(
            'DELETE',
            'Sistem',
            "Pembersihan otomatis membuang {$deleted} entri log lawas lebih dari {$days} hari."
        );

        return $deleted;
    }

    /**
     * Opsi dropdown filter.
     */
    public function getFilterOptions(): array
    {
        return [
            'modules' => AuditLog::select('module')->distinct()->pluck('module'),
            'actions' => AuditLog::select('action')->distinct()->pluck('action'),
            'users' => User::orderBy('name')->get(['id', 'name', 'email']),
        ];
    }
}
