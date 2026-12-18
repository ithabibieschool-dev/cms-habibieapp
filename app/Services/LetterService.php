<?php

namespace App\Services;

use App\Models\IncomingLetter;
use App\Models\LetterTemplate;
use App\Models\OfficialLetter;
use App\Models\Student;
use Illuminate\Http\UploadedFile;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class LetterService
{
    /**
     * Mengambil daftar surat keluar dinas (Official Letters) dengan filter & pagination.
     */
    public function getLetters(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = OfficialLetter::with(['student.currentClass', 'employee', 'template', 'createdByUser'])
            ->latest('id');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('letter_number', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhere('purpose', 'like', "%{$search}%")
                    ->orWhere('verification_code', 'like', "%{$search}%")
                    ->orWhereHas('student', function ($sq) use ($search) {
                        $sq->where('name', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($filters['letter_type'])) {
            $query->where('letter_type', $filters['letter_type']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['start_date'])) {
            $query->whereDate('letter_date', '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate('letter_date', '<=', $filters['end_date']);
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Mengambil daftar buku agenda surat masuk dengan filter & pagination.
     */
    public function getIncomingLetters(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = IncomingLetter::with('recordedByUser')
            ->latest('received_date');

        if (!empty($filters['incoming_search'])) {
            $search = $filters['incoming_search'];
            $query->where(function ($q) use ($search) {
                $q->where('agenda_number', 'like', "%{$search}%")
                    ->orWhere('reference_number', 'like', "%{$search}%")
                    ->orWhere('sender', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['incoming_urgency'])) {
            $query->where('urgency', $filters['incoming_urgency']);
        }

        if (!empty($filters['incoming_status'])) {
            $query->where('status', $filters['incoming_status']);
        }

        return $query->paginate($perPage, ['*'], 'incoming_page')->withQueryString();
    }

    /**
     * Ringkasan statistik persuratan dan administrasi tata usaha.
     */
    public function getStats(): array
    {
        $currentMonth = now()->format('Y-m');

        return [
            'total_letters_issued' => OfficialLetter::where('status', 'terbit')->count(),
            'letters_issued_this_month' => OfficialLetter::where('status', 'terbit')
                ->where('letter_date', 'like', "{$currentMonth}%")
                ->count(),
            'total_incoming_letters' => IncomingLetter::count(),
            'pending_disposition' => IncomingLetter::where('status', 'diterima')->count(),
        ];
    }

    /**
     * Ambil seluruh templat surat dinas aktif.
     */
    public function getTemplates(): array
    {
        return LetterTemplate::where('is_active', true)
            ->orderBy('id')
            ->get()
            ->toArray();
    }

    /**
     * Ambil ringkasan data siswa aktif untuk pemilih target surat kesiswaan.
     */
    public function getActiveStudents(): array
    {
        return Student::with('currentClass:id,name')
            ->where('status', 'aktif')
            ->orderBy('name')
            ->get(['id', 'name', 'nis', 'nisn', 'learning_type', 'current_class_id', 'birth_place', 'birth_date', 'father_name', 'mother_name', 'address'])
            ->toArray();
    }

    /**
     * Generate nomor surat dinas otomatis berdasarkan format templat dan tanggal surat.
     */
    public function generateLetterNumber(LetterTemplate $template, string $letterDate): string
    {
        $year = date('Y', strtotime($letterDate));
        $month = (int) date('n', strtotime($letterDate));

        $romanMonths = [
            1 => 'I', 2 => 'II', 3 => 'III', 4 => 'IV', 5 => 'V', 6 => 'VI',
            7 => 'VII', 8 => 'VIII', 9 => 'IX', 10 => 'X', 11 => 'XI', 12 => 'XII',
        ];

        $romanMonth = $romanMonths[$month] ?? 'I';

        // Hitung urutan surat untuk templat ini pada tahun berjalan
        $count = OfficialLetter::whereYear('letter_date', $year)
            ->where('letter_template_id', $template->id)
            ->count() + 1;

        $sequence = str_pad((string) $count, 3, '0', STR_PAD_LEFT);

        $format = $template->code_format ?: '421.2/[NOMOR]/SK-[KODE]/SKB/[ROMAN_MONTH]/[YEAR]';

        $codeKey = strtoupper(str_replace('sk_', '', $template->code));

        $number = str_replace(
            ['[NOMOR]', '[ROMAN_MONTH]', '[YEAR]', '[KODE]'],
            [$sequence, $romanMonth, $year, $codeKey],
            $format
        );

        // Jika nomor sudah pernah ada karena nomor manual, tambahkan suffix pembeda
        if (OfficialLetter::where('letter_number', $number)->exists()) {
            $number .= '-' . strtoupper(Str::random(3));
        }

        return $number;
    }

    /**
     * Menerbitkan surat keluar dinas (Official Letter).
     */
    public function createOfficialLetter(array $data, ?int $userId = null): OfficialLetter
    {
        return DB::transaction(function () use ($data, $userId) {
            $template = LetterTemplate::findOrFail($data['letter_template_id']);
            $letterDate = $data['letter_date'] ?? now()->toDateString();
            $letterNumber = $this->generateLetterNumber($template, $letterDate);

            $payload = [];
            $student = null;
            $studentName = '';

            if (!empty($data['student_id'])) {
                $student = Student::with('currentClass')->findOrFail($data['student_id']);
                $studentName = $student->name;
                $payload = [
                    'nama_siswa' => $student->name,
                    'nis' => $student->nis ?? '-',
                    'nisn' => $student->nisn ?? '-',
                    'kelas' => $student->currentClass?->name ?? 'Fase Fondasi A',
                    'jalur_belajar' => $student->learning_type === 'homeschooling' ? 'Homeschooling / Belajar Mandiri' : 'Reguler',
                    'ttl' => ($student->birth_place ?? 'Nusantara') . ', ' . ($student->birth_date ?? '-'),
                    'nama_ortu' => $student->father_name ?? $student->mother_name ?? 'Orang Tua / Wali',
                    'alamat' => $student->address ?? 'Nusantara',
                ];
            }

            // Gabungkan variabel kustom tambahan
            if (!empty($data['custom_variables']) && is_array($data['custom_variables'])) {
                $payload = array_merge($payload, $data['custom_variables']);
            }

            $payload['peruntukan'] = $data['purpose'] ?? 'Keperluan Administratif';
            $payload['nama_sekolah'] = 'Sekolah Karakter Bangsa';
            $payload['tahun_ajaran'] = now()->year . '/' . (now()->year + 1);

            // Kompilasi template teks
            $compiledContent = $template->content_template;
            foreach ($payload as $key => $val) {
                if (is_scalar($val)) {
                    $compiledContent = str_replace('{' . $key . '}', (string) $val, $compiledContent);
                }
            }

            $title = $template->name . ($studentName ? " - {$studentName}" : '');
            $verificationCode = 'VLT-' . strtoupper(Str::random(12));

            return OfficialLetter::create([
                'letter_template_id' => $template->id,
                'letter_number' => $letterNumber,
                'reference_number' => $data['reference_number'] ?? null,
                'letter_type' => $template->code,
                'title' => $title,
                'student_id' => $data['student_id'] ?? null,
                'employee_id' => $data['employee_id'] ?? null,
                'created_by' => $userId,
                'letter_date' => $letterDate,
                'valid_until' => $data['valid_until'] ?? null,
                'purpose' => $data['purpose'],
                'payload_data' => $payload,
                'content_html' => $compiledContent,
                'verification_code' => $verificationCode,
                'signatory_name' => $template->signatory_name,
                'signatory_title' => $template->signatory_title,
                'status' => 'terbit',
                'notes' => $data['notes'] ?? null,
            ]);
        });
    }

    /**
     * Membatalkan surat yang telah terbit.
     */
    public function cancelOfficialLetter(OfficialLetter $letter, string $reason): OfficialLetter
    {
        $letter->update([
            'status' => 'batal',
            'cancellation_reason' => $reason,
        ]);

        return $letter;
    }

    /**
     * Mencatat surat masuk fisik ke dalam buku agenda.
     */
    public function createIncomingLetter(array $data, ?UploadedFile $file = null, ?int $userId = null): IncomingLetter
    {
        $receivedDate = $data['received_date'] ?? now()->toDateString();
        $prefix = 'SM-' . date('Ym', strtotime($receivedDate));

        $count = IncomingLetter::where('agenda_number', 'like', "{$prefix}-%")->count() + 1;
        $agendaNumber = $prefix . '-' . str_pad((string) $count, 3, '0', STR_PAD_LEFT);

        $filePath = null;
        if ($file) {
            $filePath = $file->store('letters/incoming', 'public');
        }

        return IncomingLetter::create([
            'reference_number' => $data['reference_number'],
            'sender' => $data['sender'],
            'recipient' => $data['recipient'] ?? 'Kepala Sekolah',
            'subject' => $data['subject'],
            'letter_date' => $data['letter_date'],
            'received_date' => $receivedDate,
            'agenda_number' => $agendaNumber,
            'urgency' => $data['urgency'] ?? 'biasa',
            'disposition_to' => $data['disposition_to'] ?? null,
            'disposition_notes' => $data['disposition_notes'] ?? null,
            'file_path' => $filePath,
            'recorded_by' => $userId,
            'status' => $data['status'] ?? 'diterima',
        ]);
    }

    /**
     * Memperbarui disposisi surat masuk.
     */
    public function updateIncomingLetterDisposition(IncomingLetter $letter, array $data): IncomingLetter
    {
        $letter->update([
            'disposition_to' => $data['disposition_to'] ?? $letter->disposition_to,
            'disposition_notes' => $data['disposition_notes'] ?? $letter->disposition_notes,
            'status' => $data['status'] ?? 'didisposisikan',
        ]);

        return $letter;
    }

    /**
     * Menghapus surat masuk beserta berkas fisik lampiran.
     */
    public function deleteIncomingLetter(IncomingLetter $letter): void
    {
        if ($letter->file_path && Storage::disk('public')->exists($letter->file_path)) {
            Storage::disk('public')->delete($letter->file_path);
        }

        $letter->delete();
    }

    /**
     * Memverifikasi keabsahan dokumen surat dinas secara publik berdasarkan kode verifikasi QR.
     */
    public function verifyPublicLetter(string $verificationCode): ?OfficialLetter
    {
        return OfficialLetter::with(['student.currentClass', 'template', 'createdByUser'])
            ->where('verification_code', $verificationCode)
            ->first();
    }
}
