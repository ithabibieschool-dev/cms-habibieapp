<?php

namespace App\Http\Controllers;

use App\Http\Requests\ClearOldAuditLogsRequest;
use App\Services\AuditLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function __construct(
        protected AuditLogService $auditLogService
    ) {}

    /**
     * Menampilkan daftar riwayat aktivitas sistem (audit log).
     */
    public function index(Request $request): Response
    {
        $filters = $request->only([
            'search',
            'action',
            'module',
            'user_id',
            'date_from',
            'date_to',
        ]);

        return Inertia::render('System/AuditLogs/Index', [
            'logs' => $this->auditLogService->getLogs($filters),
            'stats' => $this->auditLogService->getStats(),
            'filterOptions' => $this->auditLogService->getFilterOptions(),
            'filters' => $filters,
        ]);
    }

    /**
     * Membersihkan log lawas (pruning) lebih dari N hari.
     */
    public function clearOld(ClearOldAuditLogsRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $days = (int) ($validated['days'] ?? 90);
        $count = $this->auditLogService->clearOldLogs($days);

        return back()->with('success', "Berhasil membersihkan {$count} entri log lawas lebih dari {$days} hari.");
    }
}
