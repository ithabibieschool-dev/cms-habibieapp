<?php

namespace App\Http\Controllers;

use App\Models\SystemBackup;
use App\Services\SystemBackupService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SystemBackupController extends Controller
{
    public function __construct(
        protected SystemBackupService $backupService
    ) {}

    /**
     * Menampilkan daftar riwayat cadangan database sistem.
     */
    public function index(): Response
    {
        return Inertia::render('System/Backups/Index', [
            'backups' => $this->backupService->getBackups(),
            'stats' => $this->backupService->getStats(),
        ]);
    }

    /**
     * Mengeksekusi pembuatan cadangan database baru.
     */
    public function store(Request $request): RedirectResponse
    {
        try {
            $backup = $this->backupService->createDatabaseBackup($request->user());
            return back()->with('success', "Cadangan database ({$backup->file_name}) berhasil dibuat.");
        } catch (\Exception $e) {
            return back()->with('error', "Gagal membuat cadangan database: {$e->getMessage()}");
        }
    }

    /**
     * Mengunduh file cadangan.
     */
    public function download(SystemBackup $systemBackup): BinaryFileResponse
    {
        return $this->backupService->downloadBackup($systemBackup);
    }

    /**
     * Menghapus file cadangan.
     */
    public function destroy(SystemBackup $systemBackup): RedirectResponse
    {
        $this->backupService->deleteBackup($systemBackup);

        return back()->with('success', 'File cadangan berhasil dihapus.');
    }
}
