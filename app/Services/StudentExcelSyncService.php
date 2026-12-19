<?php

namespace App\Services;

use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use ZipArchive;

class StudentExcelSyncService
{
    /**
     * Daftar kolom resmi pada template Excel Buku Induk Siswa.
     */
    public const TEMPLATE_COLUMNS = [
        'nisn',
        'nis',
        'nipd',
        'nik',
        'kk_number',
        'name',
        'gender',
        'birth_place',
        'birth_date',
        'religion',
        'blood_type',
        'child_order',
        'siblings_count',
        'address',
        'hamlet',
        'village_name',
        'district_name',
        'regency_name',
        'province_name',
        'postal_code',
        'latitude',
        'longitude',
        'distance_to_school_km',
        'phone',
        'email',
        'learning_type',
        'status',
        'previous_school',
        'admission_date',
        'weight_kg',
        'height_cm',
        'father_name',
        'father_phone',
        'father_nik',
        'father_birth_year',
        'father_education',
        'father_occupation',
        'father_income',
        'mother_name',
        'mother_phone',
        'mother_nik',
        'mother_birth_year',
        'mother_education',
        'mother_occupation',
        'mother_income',
        'guardian_name',
        'guardian_phone',
        'guardian_nik',
        'guardian_birth_year',
        'guardian_education',
        'guardian_occupation',
        'guardian_income',
        'emergency_contact_name',
        'emergency_contact_phone',
        'medical_history',
    ];

    /**
     * Buat file .xlsx sementara (template kosong dengan 1 baris contoh, atau berisi data siswa eksisting).
     */
    public function generateTemplateXlsx(bool $withExistingStudents = false): string
    {
        $rows = [self::TEMPLATE_COLUMNS];

        if ($withExistingStudents) {
            $students = Student::orderBy('name')->get(self::TEMPLATE_COLUMNS);
            foreach ($students as $student) {
                $row = [];
                foreach (self::TEMPLATE_COLUMNS as $col) {
                    $val = $student->getAttribute($col);
                    if ($val instanceof \Carbon\CarbonInterface) {
                        $val = $val->format('Y-m-d');
                    }
                    $row[] = $val !== null ? (string) $val : '';
                }
                $rows[] = $row;
            }
        } else {
            $rows[] = $this->buildExampleRow();
        }

        return $this->writeXlsxFile($rows);
    }

    /**
     * Baca & analisis file .xlsx / .csv tanpa menyimpan ke database (untuk preview di UI).
     *
     * @return array{
     *   summary: array{total_rows: int, will_create: int, will_update: int, will_skip: int, error_count: int},
     *   rows: array<int, array<string, mixed>>,
     *   errors: array<int, string>
     * }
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
                    'total_actionable_students' => 0,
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
                'existing_student_name' => $item['existing']?->name,
                'note' => $item['note'],
                'filled_fields' => $filledFields,
                'nisn' => $data['nisn'] ?? '',
                'nis' => $data['nis'] ?? '',
                'nipd' => $data['nipd'] ?? '',
                'name' => $data['name'] ?? '',
                'gender' => $data['gender'] ?? '',
                'learning_type' => $data['learning_type'] ?? '',
                'status' => $data['status'] ?? '',
                'regency_name' => $data['regency_name'] ?? '',
                'province_name' => $data['province_name'] ?? '',
                'father_name' => $data['father_name'] ?? '',
                'mother_name' => $data['mother_name'] ?? '',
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
                'total_actionable_students' => $willCreate + $willUpdate,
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
     * Baca file .xlsx atau .csv lalu sinkronkan (upsert berdasarkan nisn / nis / nipd).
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

                Student::create(array_merge([
                    'gender' => 'L',
                    'learning_type' => 'reguler',
                    'status' => 'belum_ada_kelas',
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
        $seenUnique = ['nisn' => [], 'nis' => []];
        foreach (array_slice($rawRows, 1) as $offset => $row) {
            $rowNumber = $offset + 2;
            $extracted = $this->extractRowData($row, $colIndexMap);

            $isAllEmpty = collect($extracted)->every(fn ($v) => $v === null || $v === '');
            if ($isAllEmpty || ($extracted['name'] ?? '') === 'CONTOH: Muhammad Farhan Al-Fatih') {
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

            [$existing, $matchedBy] = $this->findExistingStudentWithMatch($extracted, $matchBy);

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
                'note' => 'Siswa baru',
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
     * @return array{0: Student|null, 1: string|null}
     */
    private function findExistingStudentWithMatch(array $data, string $matchBy = 'auto'): array
    {
        $labels = [
            'nisn' => 'NISN',
            'nis' => 'NIS',
            'nipd' => 'NIPD',
            'nik' => 'NIK',
            'email' => 'Email',
            'name' => 'Nama',
        ];

        $candidates = $matchBy === 'auto' ? ['nisn', 'nis', 'nipd'] : [$matchBy];

        foreach ($candidates as $col) {
            if (! isset($labels[$col]) || empty($data[$col])) {
                continue;
            }

            $found = Student::where($col, $data[$col])->first();
            if ($found) {
                return [$found, $labels[$col]];
            }
        }

        return [null, null];
    }

    /**
     * Cek apakah kolom unik (nisn, nis) bentrok dengan siswa lain di DB atau duplikat di file Excel.
     *
     * @param  array<string, array<string, int>>  $seenUnique
     */
    private function findUniqueFieldConflict(array $extracted, ?Student $existing, int $rowNumber, array &$seenUnique): ?string
    {
        foreach (['nisn', 'nis'] as $col) {
            $val = trim((string) ($extracted[$col] ?? ''));
            if ($val === '') {
                continue;
            }

            $label = strtoupper($col);

            if (isset($seenUnique[$col][$val])) {
                $firstRow = $seenUnique[$col][$val];
                return "Baris {$rowNumber}: Duplikat {$label} '{$val}' dengan baris {$firstRow} pada file Excel.";
            }

            $conflict = Student::where($col, $val)
                ->when($existing, fn ($q) => $q->where('id', '!=', $existing->id))
                ->first(['id', 'name']);

            if ($conflict) {
                return "Baris {$rowNumber}: {$label} '{$val}' sudah digunakan oleh siswa lain ({$conflict->name}).";
            }
        }

        foreach (['nisn', 'nis'] as $col) {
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
            $idx = $colIndexMap[$col];
            $raw = isset($row[$idx]) ? trim((string) $row[$idx]) : '';

            if ($raw === '') {
                $data[$col] = null;
                continue;
            }

            $data[$col] = match ($col) {
                'gender' => str_starts_with(strtoupper($raw), 'P') ? 'P' : 'L',
                'learning_type' => strtolower($raw) === 'homeschooling' ? 'homeschooling' : 'reguler',
                'status' => in_array(strtolower($raw), ['aktif', 'belum_ada_kelas', 'calon_siswa', 'mutasi', 'lulus', 'dropout'], true)
                    ? strtolower($raw)
                    : 'belum_ada_kelas',
                'birth_date', 'admission_date' => $this->normalizeDate($raw),
                'child_order', 'siblings_count' => is_numeric($raw) ? (int) $raw : null,
                'latitude', 'longitude', 'distance_to_school_km', 'weight_kg', 'height_cm' => is_numeric(str_replace(',', '.', $raw))
                    ? (float) str_replace(',', '.', $raw)
                    : null,
                default => $raw,
            };
        }

        return $data;
    }

    private function normalizeDate(string $raw): ?string
    {
        if (is_numeric($raw) && (float) $raw > 20000) {
            return Carbon::create(1899, 12, 30)->addDays((int) round((float) $raw))->format('Y-m-d');
        }

        try {
            if (preg_match('/^\d{2}\/\d{2}\/\d{4}$/', $raw)) {
                return Carbon::createFromFormat('d/m/Y', $raw)->format('Y-m-d');
            }

            return Carbon::parse($raw)->format('Y-m-d');
        } catch (\Throwable) {
            return null;
        }
    }

    private function parseCsv(string $path): array
    {
        $handle = fopen($path, 'r');
        if (! $handle) {
            return [];
        }

        $firstLine = fgets($handle);
        rewind($handle);
        $delimiter = ($firstLine !== false && substr_count($firstLine, ';') > substr_count($firstLine, ',')) ? ';' : ',';

        $rows = [];
        while (($data = fgetcsv($handle, 0, $delimiter)) !== false) {
            if (! empty($data) && isset($data[0])) {
                $data[0] = preg_replace('/^\xEF\xBB\xBF/', '', (string) $data[0]);
            }
            $rows[] = $data;
        }
        fclose($handle);

        return $rows;
    }

    private function parseXlsx(string $path): array
    {
        $zip = new ZipArchive();
        if ($zip->open($path) !== true) {
            return [];
        }

        $sharedStrings = [];
        $sharedXml = $zip->getFromName('xl/sharedStrings.xml');
        if ($sharedXml !== false) {
            $xml = @simplexml_load_string($sharedXml);
            if ($xml && isset($xml->si)) {
                foreach ($xml->si as $si) {
                    if (isset($si->t)) {
                        $sharedStrings[] = (string) $si->t;
                    } elseif (isset($si->r)) {
                        $text = '';
                        foreach ($si->r as $run) {
                            $text .= (string) ($run->t ?? '');
                        }
                        $sharedStrings[] = $text;
                    } else {
                        $sharedStrings[] = '';
                    }
                }
            }
        }

        $sheetXml = $zip->getFromName('xl/worksheets/sheet1.xml');
        $zip->close();

        if ($sheetXml === false) {
            return [];
        }

        $sheet = @simplexml_load_string($sheetXml);
        if (! $sheet || ! isset($sheet->sheetData->row)) {
            return [];
        }

        $rows = [];
        foreach ($sheet->sheetData->row as $rowNode) {
            $rowValues = [];
            foreach ($rowNode->c as $cell) {
                $ref = (string) ($cell['r'] ?? '');
                $colLetters = preg_replace('/\d+/', '', $ref);
                $colIdx = $colLetters !== '' ? $this->columnLettersToIndex($colLetters) : count($rowValues);
                $type = (string) ($cell['t'] ?? '');

                $value = '';
                if ($type === 's') {
                    $sIdx = (int) ($cell->v ?? 0);
                    $value = $sharedStrings[$sIdx] ?? '';
                } elseif ($type === 'inlineStr') {
                    $value = (string) ($cell->is->t ?? '');
                } else {
                    $value = (string) ($cell->v ?? '');
                }

                $rowValues[$colIdx] = $value;
            }

            if (! empty($rowValues)) {
                $maxIdx = max(array_keys($rowValues));
                $normalized = [];
                for ($i = 0; $i <= $maxIdx; $i++) {
                    $normalized[] = $rowValues[$i] ?? '';
                }
                $rows[] = $normalized;
            }
        }

        return $rows;
    }

    private function writeXlsxFile(array $rows): string
    {
        $tempPath = tempnam(sys_get_temp_dir(), 'stu_xlsx_') . '.xlsx';
        $zip = new ZipArchive();
        $zip->open($tempPath, ZipArchive::CREATE | ZipArchive::OVERWRITE);

        $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            . '<Default Extension="xml" ContentType="application/xml"/>'
            . '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            . '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            . '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            . '</Types>');

        $zip->addFromString('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            . '</Relationships>');

        $zip->addFromString('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            . '<sheets><sheet name="Buku Induk Siswa" sheetId="1" r:id="rId1"/></sheets>'
            . '</workbook>');

        $zip->addFromString('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            . '</Relationships>');

        $zip->addFromString('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'
            . '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE0E7FF"/></patternFill></fill></fills>'
            . '<borders count="1"><border/></borders>'
            . '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
            . '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="1" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>'
            . '</styleSheet>');

        $sheetRowsXml = '';
        foreach ($rows as $rowIdx => $row) {
            $rNum = $rowIdx + 1;
            $styleAttr = $rowIdx === 0 ? ' s="1"' : '';
            $cellsXml = '';
            foreach ($row as $colIdx => $val) {
                $colRef = $this->indexToColumnLetters($colIdx) . $rNum;
                $escaped = htmlspecialchars((string) $val, ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $cellsXml .= "<c r=\"{$colRef}\" t=\"inlineStr\"{$styleAttr}><is><t>{$escaped}</t></is></c>";
            }
            $sheetRowsXml .= "<row r=\"{$rNum}\">{$cellsXml}</row>";
        }

        $zip->addFromString('xl/worksheets/sheet1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            . "<sheetData>{$sheetRowsXml}</sheetData>"
            . '</worksheet>');

        $zip->close();

        return $tempPath;
    }

    private function columnLettersToIndex(string $letters): int
    {
        $letters = strtoupper($letters);
        $index = 0;
        for ($i = 0; $i < strlen($letters); $i++) {
            $index = ($index * 26) + (ord($letters[$i]) - ord('A') + 1);
        }

        return $index - 1;
    }

    private function indexToColumnLetters(int $index): string
    {
        $letters = '';
        $num = $index + 1;
        while ($num > 0) {
            $mod = ($num - 1) % 26;
            $letters = chr(65 + $mod) . $letters;
            $num = intdiv($num - 1, 26);
        }

        return $letters;
    }

    private function buildExampleRow(): array
    {
        $example = [
            'nisn' => '0078129381',
            'nis' => '202601001',
            'nipd' => 'NIPD-001',
            'nik' => '3204010101150001',
            'kk_number' => '3204010101100001',
            'name' => 'CONTOH: Muhammad Farhan Al-Fatih',
            'gender' => 'L',
            'birth_place' => 'Bandung',
            'birth_date' => '2015-05-12',
            'religion' => 'Islam',
            'blood_type' => 'O',
            'child_order' => '1',
            'siblings_count' => '2',
            'address' => 'Jl. Pendidikan No. 10',
            'hamlet' => 'Dusun Krajan RT 02/RW 01',
            'village_name' => 'Cibiru Wetan',
            'district_name' => 'Cileunyi',
            'regency_name' => 'Kabupaten Bandung',
            'province_name' => 'Jawa Barat',
            'postal_code' => '40625',
            'latitude' => '-6.917464',
            'longitude' => '107.619123',
            'distance_to_school_km' => '2.5',
            'phone' => '081234567890',
            'email' => 'contoh@habibie.sch.id',
            'learning_type' => 'reguler',
            'status' => 'belum_ada_kelas',
            'previous_school' => 'TK Harapan Bangsa',
            'admission_date' => '2026-07-01',
            'weight_kg' => '32.5',
            'height_cm' => '135',
            'father_name' => 'Budi Santoso',
            'father_phone' => '081234567891',
            'father_nik' => '3204010101800001',
            'father_birth_year' => '1980',
            'father_education' => 'D4 / S1',
            'father_occupation' => 'Wiraswasta',
            'father_income' => 'Rp 5.000.000 - Rp 10.000.000',
            'mother_name' => 'Siti Aminah',
            'mother_phone' => '081234567892',
            'mother_nik' => '3204010202820002',
            'mother_birth_year' => '1982',
            'mother_education' => 'SMA / Sederajat',
            'mother_occupation' => 'Ibu Rumah Tangga',
            'mother_income' => 'Tidak Berpenghasilan',
        ];

        return array_map(fn ($col) => $example[$col] ?? '', self::TEMPLATE_COLUMNS);
    }
}
