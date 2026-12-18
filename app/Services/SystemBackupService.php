<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\SystemBackup;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SystemBackupService
{
    /**
     * Mengambil daftar riwayat cadangan sistem.
     */
    public function getBackups(int $perPage = 10): LengthAwarePaginator
    {
        return SystemBackup::with('creator:id,name,email')
            ->latest('id')
            ->paginate($perPage);
    }

    /**
     * Mengambil ringkasan statistik cadangan data.
     */
    public function getStats(): array
    {
        $totalBackups = SystemBackup::count();
        $totalBytes = SystemBackup::sum('file_size');
        $lastBackup = SystemBackup::where('status', 'selesai')->latest('id')->first();

        $formattedTotalSize = '0 B';
        if ($totalBytes >= 1073741824) {
            $formattedTotalSize = number_format($totalBytes / 1073741824, 2) . ' GB';
        } elseif ($totalBytes >= 1048576) {
            $formattedTotalSize = number_format($totalBytes / 1048576, 2) . ' MB';
        } elseif ($totalBytes >= 1024) {
            $formattedTotalSize = number_format($totalBytes / 1024, 2) . ' KB';
        } elseif ($totalBytes > 0) {
            $formattedTotalSize = $totalBytes . ' B';
        }

        return [
            'total_backups' => $totalBackups,
            'total_bytes' => (int) $totalBytes,
            'formatted_size' => $formattedTotalSize,
            'last_backup_at' => $lastBackup ? $lastBackup->created_at->format('Y-m-d H:i') : '-',
        ];
    }

    /**
     * Menghasilkan file cadangan snapshot database dan menyimpannya di storage.
     */
    public function createDatabaseBackup(?User $user = null): SystemBackup
    {
        $timestamp = now()->format('Y-m-d_His');
        $fileName = "backup_db_{$timestamp}.sql";
        $directory = storage_path('app/backups');

        if (!File::exists($directory)) {
            File::makeDirectory($directory, 0755, true);
        }

        $filePath = "{$directory}/{$fileName}";

        // Bangun dump SQL dari seluruh tabel
        $actorName = $user ? str_replace(["\r", "\n"], ' ', $user->name) : 'Sistem Otomatis';
        $headerContent = "-- Sistem Manajemen Sekolah - Backup Database Snapshot\n";
        $headerContent .= "-- Tanggal Cadangan: " . now()->toDateTimeString() . "\n";
        $headerContent .= "-- Dibuat oleh: {$actorName}\n\n";
        $headerContent .= "SET FOREIGN_KEY_CHECKS=0;\n\n";
        File::put($filePath, $headerContent);

        $tables = DB::select('SHOW TABLES');
        $dbNameKey = 'Tables_in_' . config('database.connections.mysql.database');
        $pdo = DB::getPdo();

        foreach ($tables as $tableObj) {
            $tableName = $tableObj->$dbNameKey ?? current((array) $tableObj);

            // Struktur CREATE TABLE
            $createTable = DB::select("SHOW CREATE TABLE `{$tableName}`");
            if (!empty($createTable)) {
                $createSql = $createTable[0]->{'Create Table'} ?? '';
                $tableHeader = "DROP TABLE IF EXISTS `{$tableName}`;\n" . $createSql . ";\n\n";
                File::append($filePath, $tableHeader);
            }

            // Data Baris INSERT dengan Chunking agar tidak out-of-memory
            DB::table($tableName)->orderBy(DB::raw('1'))->chunk(200, function ($rows) use ($filePath, $tableName, $pdo) {
                $chunkSql = '';
                foreach ($rows as $row) {
                    $rowArray = (array) $row;
                    $columns = array_map(fn ($col) => "`{$col}`", array_keys($rowArray));
                    $values = array_map(function ($val) use ($pdo) {
                        if (is_null($val)) return 'NULL';
                        if ($pdo) {
                            $quoted = $pdo->quote((string) $val);
                            if ($quoted !== false) {
                                return $quoted;
                            }
                        }
                        return "'" . addslashes((string) $val) . "'";
                    }, array_values($rowArray));

                    $chunkSql .= "INSERT INTO `{$tableName}` (" . implode(', ', $columns) . ") VALUES (" . implode(', ', $values) . ");\n";
                }
                File::append($filePath, $chunkSql);
            });

            File::append($filePath, "\n");
        }

        File::append($filePath, "SET FOREIGN_KEY_CHECKS=1;\n");
        $fileSize = File::size($filePath);

        $backup = SystemBackup::create([
            'file_name' => $fileName,
            'file_path' => "backups/{$fileName}",
            'file_size' => $fileSize,
            'backup_type' => 'database',
            'status' => 'selesai',
            'created_by' => $user?->id,
            'notes' => 'Cadangan database penuh (skema & data) berhasil dibuat.',
        ]);

        AuditLog::record(
            'BACKUP',
            'Sistem',
            "Pembuatan cadangan database {$fileName} (ukuran: " . $backup->formatted_size . ") selesai.",
            ['file_name' => $fileName, 'size' => $fileSize],
            $user
        );

        return $backup;
    }

    /**
     * Download file cadangan.
     */
    public function downloadBackup(SystemBackup $backup): BinaryFileResponse
    {
        $safeFileName = basename($backup->file_name);
        $fullPath = storage_path("app/backups/{$safeFileName}");

        if (!File::exists($fullPath)) {
            abort(404, 'File cadangan fisik tidak ditemukan di server.');
        }

        AuditLog::record(
            'DOWNLOAD',
            'Sistem',
            "Pengunduhan berkas cadangan database: {$safeFileName}"
        );

        return response()->download($fullPath, $safeFileName);
    }

    /**
     * Menghapus arsip cadangan sistem.
     */
    public function deleteBackup(SystemBackup $backup): bool
    {
        $safeFileName = basename($backup->file_name);
        $fullPath = storage_path("app/backups/{$safeFileName}");

        if (File::exists($fullPath)) {
            File::delete($fullPath);
        }

        $name = $safeFileName;
        $deleted = $backup->delete();

        AuditLog::record(
            'DELETE',
            'Sistem',
            "Penghapusan arsip berkas cadangan: {$name}"
        );

        return $deleted;
    }
}
