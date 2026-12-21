<?php

namespace App\Services;

use App\Models\Employee;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use ZipArchive;

class EmployeeExcelSyncService
{
    /**
     * Urutan kolom standar pada template Excel Data Pendidik & Pegawai.
     */
    public const TEMPLATE_COLUMNS = [
        'nip',
        'nuptk',
        'nik',
        'name',
        'gender',
        'type',
        'employment_status',
        'phone',
        'email',
        'address',
        'join_date',
        'max_student_capacity',
        'specialization_notes',
        'is_active',
    ];

    /**
     * Buat file .xlsx template (kosong dengan 1 baris contoh) atau export data pegawai eksisting.
     */
    public function generateTemplateXlsx(bool $withExistingEmployees = false): string
    {
        $rows = [self::TEMPLATE_COLUMNS];

        if ($withExistingEmployees) {
            $employees = Employee::orderBy('name')->get();
            foreach ($employees as $emp) {
                $rows[] = [
                    $emp->nip ?? '',
                    $emp->nuptk ?? '',
                    $emp->nik ?? '',
                    $emp->name ?? '',
                    $emp->gender ?? 'L',
                    $emp->type ?? 'guru',
                    $emp->employment_status ?? 'tetap',
                    $emp->phone ?? '',
                    $emp->email ?? '',
                    $emp->address ?? '',
                    $emp->join_date ? $emp->join_date->format('Y-m-d') : '',
                    $emp->max_student_capacity !== null ? (string) $emp->max_student_capacity : '',
                    $emp->specialization_notes ?? '',
                    $emp->is_active ? '1' : '0',
                ];
            }
        } else {
            $rows[] = [
                '198705142015031002',
                '1234567890123456',
                '3175061405870001',
                'CONTOH: Ahmad Fauzi, S.Pd',
                'L',
                'guru',
                'tetap',
                '081234567890',
                'ahmad.fauzi@sekolah.sch.id',
                'Jl. Pendidikan No. 10, Jakarta',
                '2022-07-01',
                '24',
                'Matematika & Sains',
                '1',
            ];
        }

        return $this->writeXlsxFile($rows);
    }

    /**
     * Pratinjau isi file .xlsx/.csv sebelum disimpan ke database.
     *
     * @return array<string, mixed>
     */
    public function previewImport(UploadedFile $file, string $matchBy = 'auto'): array
    {
        $analyzed = $this->analyzeFile($file, $matchBy);
        if (! empty($analyzed['fatal_error'])) {
            return [
                'file_info' => [
                    'name' => $file->getClientOriginalName(),
                    'size_bytes' => $file->getSize() ?: 0,
                    'extension' => strtoupper($file->getClientOriginalExtension()),
                    'detected_columns' => $analyzed['detected_columns'] ?? [],
                    'unknown_columns' => $analyzed['unknown_columns'] ?? [],
                ],
                'summary' => [
                    'total_rows' => 0,
                    'total_actionable_employees' => 0,
                    'will_create' => 0,
                    'will_update' => 0,
                    'will_skip' => 0,
                    'error_count' => 1,
                ],
                'rows' => [],
                'errors' => [$analyzed['fatal_error']],
            ];
        }

        $willCreate = 0;
        $willUpdate = 0;
        $willSkip = 0;
        $errors = [];
        $previewRows = [];

        foreach ($analyzed['items'] as $item) {
            if ($item['action'] === 'create') {
                $willCreate++;
            } elseif ($item['action'] === 'update') {
                $willUpdate++;
            } elseif ($item['action'] === 'error') {
                $willSkip++;
                $errors[] = $item['note'];
            } else {
                $willSkip++;
            }

            $data = $item['data'];
            $filledFields = collect($data)
                ->filter(fn ($v) => $v !== null && $v !== '')
                ->keys()
                ->values()
                ->all();

            $previewRows[] = [
                'row_number' => $item['row_number'],
                'action' => $item['action'],
                'matched_by' => $item['matched_by'],
                'existing_employee_name' => $item['existing']?->name,
                'note' => $item['note'],
                'filled_fields' => $filledFields,
                'nip' => $data['nip'] ?? '',
                'nuptk' => $data['nuptk'] ?? '',
                'nik' => $data['nik'] ?? '',
                'name' => $data['name'] ?? '',
                'gender' => $data['gender'] ?? '',
                'type' => $data['type'] ?? '',
                'employment_status' => $data['employment_status'] ?? '',
                'email' => $data['email'] ?? '',
                'phone' => $data['phone'] ?? '',
            ];
        }

        return [
            'file_info' => [
                'name' => $file->getClientOriginalName(),
                'size_bytes' => $file->getSize() ?: 0,
                'extension' => strtoupper($file->getClientOriginalExtension()),
                'detected_columns' => $analyzed['detected_columns'],
                'unknown_columns' => $analyzed['unknown_columns'],
            ],
            'summary' => [
                'total_rows' => count($previewRows),
                'total_actionable_employees' => $willCreate + $willUpdate,
                'will_create' => $willCreate,
                'will_update' => $willUpdate,
                'will_skip' => $willSkip,
                'error_count' => count($errors),
            ],
            'rows' => $previewRows,
            'errors' => $errors,
        ];
    }

    /**
     * Baca file .xlsx atau .csv lalu sinkronkan data pendidik & pegawai.
     *
     * @return array{created: int, updated: int, skipped: int, errors: array<int, string>}
     */
    public function importAndSync(UploadedFile $file, string $matchBy = 'auto'): array
    {
        $analyzed = $this->analyzeFile($file, $matchBy);
        if (! empty($analyzed['fatal_error'])) {
            return ['created' => 0, 'updated' => 0, 'skipped' => 0, 'errors' => [$analyzed['fatal_error']]];
        }

        $created = 0;
        $updated = 0;
        $skipped = 0;
        $errors = [];

        DB::transaction(function () use ($analyzed, &$created, &$updated, &$skipped, &$errors) {
            foreach ($analyzed['items'] as $item) {
                if ($item['action'] === 'skip') {
                    $skipped++;
                    continue;
                }

                if ($item['action'] === 'error') {
                    $skipped++;
                    $errors[] = $item['note'];
                    continue;
                }

                $payload = collect($item['data'])
                    ->filter(fn ($v) => $v !== null && $v !== '')
                    ->all();

                if ($item['action'] === 'update' && $item['existing']) {
                    $item['existing']->update($payload);
                    $updated++;
                    continue;
                }

                Employee::create(array_merge([
                    'gender' => 'L',
                    'type' => 'guru',
                    'employment_status' => 'tetap',
                    'is_active' => true,
                ], $payload));
                $created++;
            }
        });

        return [
            'created' => $created,
            'updated' => $updated,
            'skipped' => $skipped,
            'errors' => $errors,
        ];
    }

    /**
     * @return array{fatal_error: string|null, detected_columns: array<int, string>, unknown_columns: array<int, string>, items: array<int, array<string, mixed>>}
     */
    private function analyzeFile(UploadedFile $file, string $matchBy = 'auto'): array
    {
        $ext = strtolower($file->getClientOriginalExtension());
        $rawRows = in_array($ext, ['csv', 'txt'], true)
            ? $this->parseCsv($file->getRealPath())
            : $this->parseXlsx($file->getRealPath());

        if (count($rawRows) < 2) {
            return [
                'fatal_error' => 'File kosong atau hanya berisi baris header.',
                'detected_columns' => [],
                'unknown_columns' => [],
                'items' => [],
            ];
        }

        $headers = array_map(fn ($h) => strtolower(trim((string) $h)), $rawRows[0]);
        $colIndexMap = array_flip($headers);

        $nonEmptyHeaders = array_values(array_filter($headers, fn ($h) => $h !== ''));
        $detectedColumns = array_values(array_intersect($nonEmptyHeaders, self::TEMPLATE_COLUMNS));
        $unknownColumns = array_values(array_diff($nonEmptyHeaders, self::TEMPLATE_COLUMNS));

        if (! isset($colIndexMap['name'])) {
            return [
                'fatal_error' => 'Kolom wajib "name" tidak ditemukan pada baris header.',
                'detected_columns' => $detectedColumns,
                'unknown_columns' => $unknownColumns,
                'items' => [],
            ];
        }

        $items = [];
        $seenUnique = ['nip' => [], 'nuptk' => [], 'email' => []];

        foreach (array_slice($rawRows, 1) as $offset => $row) {
            $rowNumber = $offset + 2;
            $extracted = $this->extractRowData($row, $colIndexMap);

            $isAllEmpty = collect($extracted)->every(fn ($v) => $v === null || $v === '');
            if ($isAllEmpty || ($extracted['name'] ?? '') === 'CONTOH: Ahmad Fauzi, S.Pd') {
                $items[] = [
                    'row_number' => $rowNumber,
                    'action' => 'skip',
                    'matched_by' => null,
                    'existing' => null,
                    'note' => 'Baris kosong / contoh dilewati',
                    'data' => $extracted,
                ];
                continue;
            }

            [$existing, $matchedBy] = $this->findExistingEmployeeWithMatch($extracted, $matchBy);

            if (! $existing && empty($extracted['name'])) {
                $items[] = [
                    'row_number' => $rowNumber,
                    'action' => 'error',
                    'matched_by' => null,
                    'existing' => null,
                    'note' => "Baris {$rowNumber}: Kolom 'name' kosong sehingga dilewati.",
                    'data' => $extracted,
                ];
                continue;
            }

            $conflictError = $this->findUniqueFieldConflict($extracted, $existing, $rowNumber, $seenUnique);
            if ($conflictError !== null) {
                $items[] = [
                    'row_number' => $rowNumber,
                    'action' => 'error',
                    'matched_by' => $matchedBy,
                    'existing' => $existing,
                    'note' => $conflictError,
                    'data' => $extracted,
                ];
                continue;
            }

            if ($existing) {
                $hasNonEmpty = collect($extracted)->some(fn ($v) => $v !== null && $v !== '');
                $items[] = [
                    'row_number' => $rowNumber,
                    'action' => $hasNonEmpty ? 'update' : 'skip',
                    'matched_by' => $matchedBy,
                    'existing' => $existing,
                    'note' => $hasNonEmpty ? "Perbarui (cocok {$matchedBy})" : 'Tidak ada kolom berubah',
                    'data' => $extracted,
                ];
                continue;
            }

            $items[] = [
                'row_number' => $rowNumber,
                'action' => 'create',
                'matched_by' => null,
                'existing' => null,
                'note' => 'Pegawai baru',
                'data' => $extracted,
            ];
        }

        return [
            'fatal_error' => null,
            'detected_columns' => $detectedColumns,
            'unknown_columns' => $unknownColumns,
            'items' => $items,
        ];
    }

    /**
     * @return array{0: Employee|null, 1: string|null}
     */
    private function findExistingEmployeeWithMatch(array $data, string $matchBy = 'auto'): array
    {
        $labels = [
            'nip' => 'NIP',
            'nuptk' => 'NUPTK',
            'nik' => 'NIK',
            'email' => 'Email',
            'name' => 'Nama',
        ];

        $candidates = $matchBy === 'auto' ? ['nip', 'nuptk', 'nik', 'email'] : [$matchBy];

        foreach ($candidates as $col) {
            if (! isset($labels[$col]) || empty($data[$col])) {
                continue;
            }

            $found = Employee::where($col, $data[$col])->first();
            if ($found) {
                return [$found, $labels[$col]];
            }
        }

        return [null, null];
    }

    /**
     * Cek apakah kolom unik (nip, nuptk, email) bentrok dengan pegawai lain di DB atau duplikat di file Excel.
     *
     * @param  array<string, array<string, int>>  $seenUnique
     */
    private function findUniqueFieldConflict(array $extracted, ?Employee $existing, int $rowNumber, array &$seenUnique): ?string
    {
        foreach (['nip', 'nuptk', 'email'] as $col) {
            $val = trim((string) ($extracted[$col] ?? ''));
            if ($val === '') {
                continue;
            }

            $label = strtoupper($col);

            if (isset($seenUnique[$col][$val])) {
                $firstRow = $seenUnique[$col][$val];
                return "Baris {$rowNumber}: Duplikat {$label} '{$val}' dengan baris {$firstRow} pada file Excel.";
            }

            $conflict = Employee::where($col, $val)
                ->when($existing, fn ($q) => $q->where('id', '!=', $existing->id))
                ->first(['id', 'name']);

            if ($conflict) {
                return "Baris {$rowNumber}: {$label} '{$val}' sudah digunakan oleh pegawai lain ({$conflict->name}).";
            }
        }

        foreach (['nip', 'nuptk', 'email'] as $col) {
            $val = trim((string) ($extracted[$col] ?? ''));
            if ($val !== '') {
                $seenUnique[$col][$val] = $rowNumber;
            }
        }

        return null;
    }

    private function extractRowData(array $row, array $colIndexMap): array
    {
        $data = [];
        foreach (self::TEMPLATE_COLUMNS as $col) {
            if (! isset($colIndexMap[$col])) {
                continue;
            }
            $raw = trim((string) ($row[$colIndexMap[$col]] ?? ''));
            if ($raw === '') {
                $data[$col] = null;
                continue;
            }

            if ($col === 'gender') {
                $upper = strtoupper($raw);
                $data[$col] = in_array($upper, ['P', 'PEREMPUAN', 'WANITA'], true) ? 'P' : 'L';
            } elseif ($col === 'type') {
                $lower = strtolower($raw);
                $data[$col] = match ($lower) {
                    'staf', 'staff', 'karyawan', 'tu' => 'staf',
                    'kepala_sekolah', 'kepala sekolah', 'kepsek' => 'kepala_sekolah',
                    'konselor_bk', 'konselor bk', 'konselor', 'bk' => 'konselor_bk',
                    default => 'guru',
                };
            } elseif ($col === 'employment_status') {
                $lower = strtolower($raw);
                $data[$col] = in_array($lower, ['tetap', 'kontrak', 'honorer'], true) ? $lower : 'tetap';
            } elseif ($col === 'join_date') {
                $data[$col] = $this->normalizeDate($raw);
            } elseif ($col === 'max_student_capacity') {
                $data[$col] = is_numeric($raw) ? max(1, (int) $raw) : null;
            } elseif ($col === 'is_active') {
                $lower = strtolower($raw);
                $data[$col] = ! in_array($lower, ['0', 'false', 'tidak', 'nonaktif', 'no'], true);
            } else {
                $data[$col] = $raw;
            }
        }

        return $data;
    }

    private function normalizeDate(string $raw): ?string
    {
        if (is_numeric($raw) && (float) $raw > 1000) {
            $unix = ((int) $raw - 25569) * 86400;
            return gmdate('Y-m-d', $unix);
        }

        try {
            return Carbon::parse($raw)->format('Y-m-d');
        } catch (\Throwable) {
            return null;
        }
    }

    private function parseCsv(string $path): array
    {
        $rows = [];
        if (($handle = fopen($path, 'r')) !== false) {
            $firstLine = fgets($handle);
            rewind($handle);
            $delimiter = ($firstLine && substr_count($firstLine, ';') > substr_count($firstLine, ',')) ? ';' : ',';
            while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
                $rows[] = array_map(fn ($v) => is_string($v) ? preg_replace('/^\xEF\xBB\xBF/', '', $v) : (string) $v, $row);
            }
            fclose($handle);
        }

        return $rows;
    }

    private function parseXlsx(string $path): array
    {
        $zip = new ZipArchive();
        if ($zip->open($path) !== true) {
            throw new RuntimeException('Gagal membuka file .xlsx. Pastikan file tidak rusak.');
        }

        $sharedStrings = [];
        if (($ssXml = $zip->getFromName('xl/sharedStrings.xml')) !== false) {
            $xml = @simplexml_load_string($ssXml);
            if ($xml) {
                foreach ($xml->si as $si) {
                    if (isset($si->t)) {
                        $sharedStrings[] = (string) $si->t;
                    } else {
                        $text = '';
                        foreach ($si->r as $r) {
                            $text .= (string) $r->t;
                        }
                        $sharedStrings[] = $text;
                    }
                }
            }
        }

        $sheetXml = $zip->getFromName('xl/worksheets/sheet1.xml');
        $zip->close();

        if ($sheetXml === false) {
            return [];
        }

        $xml = @simplexml_load_string($sheetXml);
        if (! $xml || ! isset($xml->sheetData->row)) {
            return [];
        }

        $rows = [];
        foreach ($xml->sheetData->row as $rowNode) {
            $currentRow = [];
            foreach ($rowNode->c as $cell) {
                $ref = (string) $cell['r'];
                preg_match('/^[A-Z]+/', $ref, $matches);
                $colIndex = isset($matches[0]) ? $this->columnLettersToIndex($matches[0]) : count($currentRow);

                while (count($currentRow) < $colIndex) {
                    $currentRow[] = '';
                }

                $type = (string) $cell['t'];
                $val = '';
                if ($type === 's') {
                    $idx = (int) $cell->v;
                    $val = $sharedStrings[$idx] ?? '';
                } elseif ($type === 'inlineStr') {
                    $val = (string) ($cell->is->t ?? '');
                } else {
                    $val = (string) ($cell->v ?? '');
                }
                $currentRow[$colIndex] = $val;
            }
            $rows[] = $currentRow;
        }

        return $rows;
    }

    private function writeXlsxFile(array $rows): string
    {
        $tempPath = tempnam(sys_get_temp_dir(), 'emp_xlsx_') . '.xlsx';
        $zip = new ZipArchive();
        if ($zip->open($tempPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new RuntimeException('Gagal membuat file Excel sementara.');
        }

        $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            . '<Default Extension="xml" ContentType="application/xml"/>'
            . '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            . '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            . '</Types>');

        $zip->addFromString('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            . '</Relationships>');

        $zip->addFromString('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            . '<sheets><sheet name="Data Pegawai" sheetId="1" r:id="rId1"/></sheets>'
            . '</workbook>');

        $zip->addFromString('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            . '</Relationships>');

        $sheetRowsXml = '';
        foreach ($rows as $rIdx => $row) {
            $rowNum = $rIdx + 1;
            $cellsXml = '';
            foreach (array_values($row) as $cIdx => $val) {
                $colRef = $this->indexToColumnLetters($cIdx) . $rowNum;
                $escaped = htmlspecialchars((string) $val, ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $cellsXml .= "<c r=\"{$colRef}\" t=\"inlineStr\"><is><t>{$escaped}</t></is></c>";
            }
            $sheetRowsXml .= "<row r=\"{$rowNum}\">{$cellsXml}</row>";
        }

        $zip->addFromString('xl/worksheets/sheet1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . '<sheetData>' . $sheetRowsXml . '</sheetData>'
            . '</worksheet>');

        $zip->close();

        return $tempPath;
    }

    private function columnLettersToIndex(string $letters): int
    {
        $letters = strtoupper($letters);
        $index = 0;
        for ($i = 0, $len = strlen($letters); $i < $len; $i++) {
            $index = $index * 26 + (ord($letters[$i]) - 64);
        }

        return $index - 1;
    }

    private function indexToColumnLetters(int $index): string
    {
        $letters = '';
        $index++;
        while ($index > 0) {
            $mod = ($index - 1) % 26;
            $letters = chr(65 + $mod) . $letters;
            $index = intdiv($index - $mod, 26);
        }

        return $letters;
    }
}
