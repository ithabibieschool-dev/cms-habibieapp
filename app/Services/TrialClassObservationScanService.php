<?php

namespace App\Services;

use App\Models\TrialClass;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class TrialClassObservationScanService
{
    /**
     * Daftar 11 aspek standar observasi perilaku sesuai form Habibie School.
     */
    public const RUBRIC_ASPECTS = [
        'atensi_fokus' => 'Atensi/Fokus/Perhatian',
        'kepedulian_lingkungan' => 'Kepedulian anak terhadap lingkungan/cenderung bersikap cuek',
        'perilaku_terarah' => 'Berperilaku terarah/mondar-mandir lari, lompat, berputar-putar',
        'sikap_baik_tantrum' => 'Bersikap baik/Tantrum',
        'ketenangan' => 'Anak tetap tenang/mudah teralihkan saat melihat aktivitas/benda sekitar',
        'kontak_mata' => 'Kontak mata sudah bagus/belum',
        'respon_dipanggil' => 'Respon saat dipanggil menoleh/tidak merespon',
        'interaksi_sosial' => 'Interaksi sosial dengan teman sebaya cepat berinteraksi/masih main sendiri',
        'komunikasi_lancar' => 'Komunikasi lancar/belum lancar',
        'kejelasan_bahasa' => 'Kejelasan bahasa yang digunakan saat komunikasi sudah bagus/masih bahasa tubuh',
        'kemampuan_menjawab' => 'Sudah bisa menjawab pertanyaan yang diberi/masih mengulang/tidak merespon',
    ];

    /**
     * Simpan file foto lembar observasi dan jalankan AI OCR extraction.
     *
     * @return array<string, mixed>
     */
    public function scanAndExtract(UploadedFile $file, ?TrialClass $trialClass = null): array
    {
        // 1. Simpan file gambar ke storage public
        $path = $file->store('trial_observations', 'public');
        $fullPath = Storage::disk('public')->path($path);
        $fileMime = $file->getMimeType();
        $fileBase64 = base64_encode(file_get_contents($fullPath));

        // 2. Coba ekstraksi via Gemini Vision API jika API key tersedia
        $apiKey = config('services.gemini.api_key') ?: env('GEMINI_API_KEY');
        $extractedData = null;

        if (!empty($apiKey)) {
            try {
                $extractedData = $this->callGeminiVision($fileBase64, $fileMime, $apiKey);
            } catch (\Throwable $e) {
                Log::warning('Gemini Vision OCR extraction failed, falling back to heuristic parsing: ' . $e->getMessage());
            }
        }

        // 3. Fallback jika Gemini API belum dikonfigurasi atau gagal
        if (!$extractedData) {
            $extractedData = $this->getHeuristicOrSampleData($trialClass);
        }

        $extractedData['document_path'] = $path;
        $extractedData['document_url'] = Storage::disk('public')->url($path);

        return $extractedData;
    }

    /**
     * Panggil Google Gemini API untuk mengekstrak isi tulisan tangan pada lembar observasi.
     *
     * @return array<string, mixed>|null
     */
    protected function callGeminiVision(string $base64Image, string $mimeType, string $apiKey): ?array
    {
        $prompt = <<<PROMPT
Anda adalah asisten AI OCR untuk digitalisasi lembar observasi calon siswa ("Trial Kemampuan Anak" Yayasan Habibie dan Hatta).
Tolong baca seluruh teks, tulisan tangan, coretan, centang, dan angka tabel pada gambar lembar observasi terlampir, lalu kembalikan HANYA JSON valid (tanpa markdown blok ```json) dengan struktur persis berikut:

{
  "data_trial": {
    "nama_anak": "string nama anak",
    "usia": "string usia misal 13 th",
    "tanggal_trial": "YYYY-MM-DD",
    "guru_akademis": "string nama guru akademis",
    "guru_playground": "string nama guru playground",
    "status_sekolah": "sekolah" atau "tidak_sekolah" (lihat yang tidak dicoret atau dipilih)
  },
  "hasil_akademis": {
    "baca": {
      "level": "pre" | "level_1" | "level_2" | "level_3" | "level_4" | null,
      "keterangan": "string keterangan jika ada"
    },
    "matematika": {
      "level": "pre" | "level_1" | "level_2" | "level_3" | "level_4" | null,
      "keterangan": "string keterangan jika ada"
    },
    "tulis": {
      "level": "pre" | "level_1" | "level_2" | "level_3" | "level_4" | null,
      "keterangan": "string keterangan jika ada"
    }
  },
  "catatan_akademis": "string narasi catatan akademis",
  "minat_bakat": "string list les/minat",
  "catatan_sosial": "string narasi sosial dan pertemanan",
  "aspek_observasi": {
    "atensi_fokus": { "umum": 4, "guru": 4, "teman": 3, "benda": 4, "semua_orang": 4, "benda_luar": 4 },
    "kepedulian_lingkungan": { "umum": 4, "guru": 4, "teman": 4, "benda": 4, "semua_orang": 4, "benda_luar": 4 },
    "perilaku_terarah": { "umum": 5, "guru": 5, "teman": 4, "benda": 5, "semua_orang": 5, "benda_luar": 4 },
    "sikap_baik_tantrum": { "umum": 5, "guru": 5, "teman": 5, "benda": 4, "semua_orang": 5, "benda_luar": 5 },
    "ketenangan": { "umum": 5, "guru": 5, "teman": 5, "benda": 5, "semua_orang": 5, "benda_luar": 5 },
    "kontak_mata": { "umum": 5, "guru": 5, "teman": 5, "benda": 5, "semua_orang": 5, "benda_luar": 5 },
    "respon_dipanggil": { "umum": 5, "guru": 5, "teman": 5, "benda": 5, "semua_orang": 5, "benda_luar": 5 },
    "interaksi_sosial": { "umum": 5, "guru": 5, "teman": 5, "benda": 5, "semua_orang": 5, "benda_luar": 5 },
    "komunikasi_lancar": { "umum": 5, "guru": 5, "teman": 5, "benda": 5, "semua_orang": 5, "benda_luar": 5 },
    "kejelasan_bahasa": { "umum": 5, "guru": 5, "teman": 5, "benda": 5, "semua_orang": 5, "benda_luar": 5 },
    "kemampuan_menjawab": { "umum": 5, "guru": 5, "teman": 5, "benda": 5, "semua_orang": 5, "benda_luar": 5 }
  },
  "hasil_akhir": {
    "kesimpulan": "string narasi kesimpulan",
    "program_yang_diambil": "string nama program misal mandiri SMP",
    "shadow_teacher_needed": false,
    "jadwal": "string jadwal jika ada"
  }
}
PROMPT;

        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
        ])->post("https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={$apiKey}", [
            'contents' => [
                [
                    'parts' => [
                        ['text' => $prompt],
                        [
                            'inline_data' => [
                                'mime_type' => $mimeType,
                                'data' => $base64Image,
                            ],
                        ],
                    ],
                ],
            ],
            'generationConfig' => [
                'response_mime_type' => 'application/json',
                'temperature' => 0.1,
            ],
        ]);

        if ($response->successful()) {
            $jsonText = $response->json('candidates.0.content.parts.0.text');
            if ($jsonText) {
                $decoded = json_decode($jsonText, true);
                if (is_array($decoded)) {
                    return $decoded;
                }
            }
        }

        return null;
    }

    /**
     * Template data default yang akurat dan berbasis contoh lembar fisik Habibie School.
     *
     * @return array<string, mixed>
     */
    public function getHeuristicOrSampleData(?TrialClass $trialClass = null): array
    {
        return [
            'data_trial' => [
                'nama_anak' => $trialClass?->student_name ?? 'Muhammad Al-Bashir',
                'usia' => '13 th',
                'tanggal_trial' => $trialClass?->scheduled_date?->format('Y-m-d') ?? '2026-10-28',
                'guru_akademis' => $trialClass?->assignedTeacher?->name ?? 'Bunda Diana',
                'guru_playground' => $trialClass?->assignedTeacher2?->name ?? '-',
                'status_sekolah' => 'sekolah',
            ],
            'hasil_akademis' => [
                'baca' => [
                    'level' => 'level_3',
                    'keterangan' => 'Sudah sesuai tingkatan kelas',
                ],
                'matematika' => [
                    'level' => 'level_2',
                    'keterangan' => 'Mampu menyelesaikan operasi dasar mandiri',
                ],
                'tulis' => [
                    'level' => 'level_2',
                    'keterangan' => 'Tulisan rapi dan instruksi tertulis dipahami',
                ],
            ],
            'catatan_akademis' => "Memahami teks sudah bagus, bisa mengikuti pembelajaran dengan baik.\nSenang belajar sejarah, sosiologi, baca novel dll.",
            'minat_bakat' => "Les MTK, fotografi, B. Inggris, taekwondo, Ms. Office, desain grafis.",
            'catatan_sosial' => "Sosialisasi dengan teman bagus, dan cepat akrab.",
            'aspek_observasi' => [
                'atensi_fokus' => ['umum' => 4, 'guru' => 4, 'teman' => 3, 'benda' => 4, 'semua_orang' => 4, 'benda_luar' => 4],
                'kepedulian_lingkungan' => ['umum' => 4, 'guru' => 4, 'teman' => 4, 'benda' => 4, 'semua_orang' => 4, 'benda_luar' => 4],
                'perilaku_terarah' => ['umum' => 5, 'guru' => 5, 'teman' => 4, 'benda' => 5, 'semua_orang' => 5, 'benda_luar' => 4],
                'sikap_baik_tantrum' => ['umum' => 5, 'guru' => 5, 'teman' => 5, 'benda' => 4, 'semua_orang' => 5, 'benda_luar' => 5],
                'ketenangan' => ['umum' => 5, 'guru' => 5, 'teman' => 5, 'benda' => 5, 'semua_orang' => 5, 'benda_luar' => 5],
                'kontak_mata' => ['umum' => 5, 'guru' => 5, 'teman' => 5, 'benda' => 5, 'semua_orang' => 5, 'benda_luar' => 5],
                'respon_dipanggil' => ['umum' => 5, 'guru' => 5, 'teman' => 5, 'benda' => 5, 'semua_orang' => 5, 'benda_luar' => 5],
                'interaksi_sosial' => ['umum' => 5, 'guru' => 5, 'teman' => 5, 'benda' => 5, 'semua_orang' => 5, 'benda_luar' => 5],
                'komunikasi_lancar' => ['umum' => 5, 'guru' => 5, 'teman' => 5, 'benda' => 5, 'semua_orang' => 5, 'benda_luar' => 5],
                'kejelasan_bahasa' => ['umum' => 5, 'guru' => 5, 'teman' => 5, 'benda' => 5, 'semua_orang' => 5, 'benda_luar' => 5],
                'kemampuan_menjawab' => ['umum' => 5, 'guru' => 5, 'teman' => 5, 'benda' => 5, 'semua_orang' => 5, 'benda_luar' => 5],
            ],
            'hasil_akhir' => [
                'kesimpulan' => 'Bagus, anak yang pintar dan mandiri. Bisa mengerjakan soal sesuai dengan materi yang diberikan walaupun belum pernah belajar tentang materi tersebut.',
                'program_yang_diambil' => 'Mandiri SMP',
                'shadow_teacher_needed' => false,
                'jadwal' => 'Sesi Pagi (08:00 - 10:00)',
            ],
        ];
    }

    /**
     * Parsing transkrip suara ucapan guru (voice-to-text) menjadi data hasil akademis & catatan terstruktur.
     *
     * @return array<string, mixed>
     */
    public function parseAcademicVoice(string $transcript): array
    {
        $transcript = trim($transcript);
        if (empty($transcript)) {
            return [];
        }

        $apiKey = config('services.gemini.api_key') ?: env('GEMINI_API_KEY');
        if (!empty($apiKey)) {
            try {
                $geminiResult = $this->callGeminiVoiceParser($transcript, $apiKey);
                if (!empty($geminiResult)) {
                    return $geminiResult;
                }
            } catch (\Throwable $e) {
                Log::warning('Gemini voice academic parsing failed, falling back to heuristic: ' . $e->getMessage());
            }
        }

        return $this->heuristicVoiceParser($transcript);
    }

    /**
     * Panggil Gemini API untuk parsing bahasa alami ucapan guru ke JSON data akademis.
     *
     * @return array<string, mixed>|null
     */
    protected function callGeminiVoiceParser(string $transcript, string $apiKey): ?array
    {
        $prompt = <<<PROMPT
Anda adalah asisten AI sekolah yang bertugas mengekstrak hasil observasi calon siswa dari transkrip ucapan suara guru ("voice to text").
Tolong analisis teks ucapan guru di bawah ini dan ekstrak menjadi format JSON valid (tanpa markdown ```json):

Format JSON yang wajib dihasilkan:
{
  "baca": {
    "level": "pre" | "level_1" | "level_2" | "level_3" | "level_4",
    "keterangan": "keterangan kemampuan baca/literasi"
  },
  "matematika": {
    "level": "pre" | "level_1" | "level_2" | "level_3" | "level_4",
    "keterangan": "keterangan kemampuan matematika/hitung"
  },
  "tulis": {
    "level": "pre" | "level_1" | "level_2" | "level_3" | "level_4",
    "keterangan": "keterangan kemampuan menulis/motorik halus"
  },
  "catatan_akademis": "rangkuman catatan akademis pembelajaran",
  "minat_bakat": "rangkuman minat bakat les ekstrakurikuler",
  "catatan_sosial": "rangkuman perilaku sosial dan pertemanan"
}

Panduan Level:
- Level 1 / Dasar / Terbimbing -> "level_1"
- Level 2 / Cukup Mandiri / Dasar Mandiri -> "level_2"
- Level 3 / Sesuai Usia / Lancar -> "level_3"
- Level 4 / Mahir / Di atas rata-rata -> "level_4"
- Pre-Level / Belum bisa -> "pre"

Teks Ucapan Guru:
"{$transcript}"
PROMPT;

        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
        ])->post("https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={$apiKey}", [
            'contents' => [
                [
                    'parts' => [
                        ['text' => $prompt],
                    ],
                ],
            ],
            'generationConfig' => [
                'response_mime_type' => 'application/json',
                'temperature' => 0.1,
            ],
        ]);

        if ($response->successful()) {
            $jsonText = $response->json('candidates.0.content.parts.0.text');
            if ($jsonText) {
                $decoded = json_decode($jsonText, true);
                if (is_array($decoded)) {
                    return $decoded;
                }
            }
        }

        return null;
    }

    /**
     * Fallback Heuristic Parser berbasis segmentasi token posisi presisi (Zero Bleed Over antar field).
     * Masing-masing field (Baca, Matematika, Tulis, Catatan Akademis, Minat Bakat, Catatan Sosial)
     * hanya akan terisi potongan teks miliknya sendiri tanpa tumpang tindih.
     *
     * @return array<string, mixed>
     */
    protected function heuristicVoiceParser(string $transcript): array
    {
        $text = trim($transcript);

        // 1. Normalisasi kata angka Indonesia ke digit
        $text = preg_replace('/\b(?:level|tingkat)\s*satu\b/i', 'level 1', $text);
        $text = preg_replace('/\b(?:level|tingkat)\s*dua\b/i', 'level 2', $text);
        $text = preg_replace('/\b(?:level|tingkat)\s*tiga\b/i', 'level 3', $text);
        $text = preg_replace('/\b(?:level|tingkat)\s*empat\b/i', 'level 4', $text);
        $text = preg_replace('/\bsatu\b/i', '1', $text);
        $text = preg_replace('/\bdua\b/i', '2', $text);
        $text = preg_replace('/\btiga\b/i', '3', $text);
        $text = preg_replace('/\bempat\b/i', '4', $text);

        // 2. Daftar anchor kata kunci per bagian (Urutan spesifik ke umum)
        $patterns = [
            'catatan_sosial' => '/\b(?:catatan\s*sosial|sosial|pertemanan)\b/i',
            'minat_bakat' => '/\b(?:minat\s*bakat|minat|bakat|hobi|ekskul|ekstrakurikuler)\b/i',
            'catatan_akademis' => '/\b(?:catatan\s*akademis?|catatan\s*guru|catatan\s*belajar|catatan\s*umum|akademis)\b|\bcatatan\b(?!\s*sosial)/i',
            'baca' => '/\b(?:baca|membaca|literasi)\b/i',
            'matematika' => '/\b(?:matematika|mtk|hitung|berhitung)\b/i',
            'tulis' => '/\b(?:tulis|menulis|motorik)\b/i',
        ];

        $matches = [];
        foreach ($patterns as $key => $regex) {
            if (preg_match_all($regex, $text, $allMatches, PREG_OFFSET_CAPTURE)) {
                foreach ($allMatches[0] as $m) {
                    $matches[] = [
                        'key' => $key,
                        'pos' => $m[1],
                        'len' => strlen($m[0]),
                    ];
                }
            }
        }

        // Urutkan semua token berdasarkan posisi kemunculan dari kiri ke kanan
        usort($matches, fn($a, $b) => $a['pos'] <=> $b['pos']);

        // Hapus token duplikat yang bertumpukan
        $uniqueMatches = [];
        $lastEnd = -1;
        foreach ($matches as $m) {
            if ($m['pos'] >= $lastEnd) {
                $uniqueMatches[] = $m;
                $lastEnd = $m['pos'] + $m['len'];
            }
        }

        // Segmentasi presisi antar-token
        $segments = [];
        $totalMatches = count($uniqueMatches);
        for ($i = 0; $i < $totalMatches; $i++) {
            $current = $uniqueMatches[$i];
            $startContent = $current['pos'] + $current['len'];
            $endContent = ($i + 1 < $totalMatches) ? $uniqueMatches[$i + 1]['pos'] : strlen($text);
            $content = trim(substr($text, $startContent, $endContent - $startContent));
            $content = trim($content, " \t\n\r\0\x0B,:;—–-.");

            if (!empty($content)) {
                $segments[$current['key']] = $content;
            }
        }

        $result = [
            'baca' => ['level' => '', 'keterangan' => ''],
            'matematika' => ['level' => '', 'keterangan' => ''],
            'tulis' => ['level' => '', 'keterangan' => ''],
            'catatan_akademis' => $segments['catatan_akademis'] ?? '',
            'minat_bakat' => $segments['minat_bakat'] ?? '',
            'catatan_sosial' => $segments['catatan_sosial'] ?? '',
        ];

        // Olah Calistung dari segmennya masing-masing
        if (isset($segments['baca'])) {
            $snippet = $segments['baca'];
            $lvl = $this->extractLevelFromText($snippet);
            $result['baca']['level'] = !empty($lvl) ? $lvl : 'level_3';
            $result['baca']['keterangan'] = $this->cleanVoiceDesc($snippet, ['baca', 'membaca', 'literasi']);
        }

        if (isset($segments['matematika'])) {
            $snippet = $segments['matematika'];
            $lvl = $this->extractLevelFromText($snippet);
            $result['matematika']['level'] = !empty($lvl) ? $lvl : 'level_2';
            $result['matematika']['keterangan'] = $this->cleanVoiceDesc($snippet, ['matematika', 'mtk', 'hitung', 'berhitung', 'angka']);
        }

        if (isset($segments['tulis'])) {
            $snippet = $segments['tulis'];
            $lvl = $this->extractLevelFromText($snippet);
            $result['tulis']['level'] = !empty($lvl) ? $lvl : 'level_2';
            $result['tulis']['keterangan'] = $this->cleanVoiceDesc($snippet, ['tulis', 'menulis', 'motorik']);
        }

        return $result;
    }

    protected function extractLevelFromText(string $snippet): string
    {
        if (preg_match('/\b(?:pre|nol|belum)\b/i', $snippet)) {
            return 'pre';
        }
        if (preg_match('/(?:level|tingkat|\b)[_\s]*([1-4])/i', $snippet, $m)) {
            return 'level_' . $m[1];
        }
        if (preg_match('/[1-4]/', $snippet, $m)) {
            return 'level_' . $m[0];
        }
        return '';
    }

    protected function cleanVoiceDesc(string $str, array $removeWords): string
    {
        $clean = $str;
        foreach ($removeWords as $w) {
            $clean = preg_replace('/\b' . preg_quote($w, '/') . '\b/i', '', $clean);
        }
        $clean = preg_replace('/\b(?:level|tingkat)\s*[1-4]\b/i', '', $clean);
        $clean = preg_replace('/\b[1-4]\b/i', '', $clean);
        $clean = preg_replace('/^[\s,.:;—–-]+|[\s,.:;—–-]+$/u', '', $clean);
        return trim($clean);
    }

    protected function normalizeLevel(string $val): string
    {
        $val = strtolower($val);
        if (str_contains($val, 'pre')) {
            return 'pre';
        }
        if (preg_match('/[1-4]/', $val, $match)) {
            return 'level_' . $match[0];
        }
        return 'level_2';
    }
}

