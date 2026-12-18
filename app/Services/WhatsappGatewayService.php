<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentInvoice;
use App\Models\User;
use App\Models\WhatsappBroadcast;
use App\Models\WhatsappLog;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhatsappGatewayService
{
    /**
     * Normalize Indonesian phone number into international format (628...).
     */
    public function normalizePhoneNumber(string $phone): string
    {
        $cleaned = preg_replace('/[^0-9]/', '', $phone);

        if (str_starts_with($cleaned, '08')) {
            return '62' . substr($cleaned, 1);
        }

        if (str_starts_with($cleaned, '8')) {
            return '62' . $cleaned;
        }

        return $cleaned;
    }

    /**
     * Send a single direct WhatsApp message and record the communication log.
     */
    public function sendDirectMessage(
        string $phone,
        string $message,
        string $messageType = 'custom',
        ?string $recipientName = null,
        string $recipientType = 'parent',
        ?int $relatedId = null,
        ?string $relatedType = null,
        ?int $broadcastId = null
    ): WhatsappLog {
        $normalizedPhone = $this->normalizePhoneNumber($phone);

        // Ambil konfigurasi gateway dari database settings jika ada
        $settings = DB::table('settings')->pluck('value', 'key')->all();
        $provider = $settings['whatsapp_provider'] ?? 'mock_simulated';
        $apiUrl = $settings['whatsapp_api_url'] ?? null;
        $apiToken = $settings['whatsapp_api_token'] ?? null;

        $status = 'sent';
        $providerResponse = null;
        $errorMessage = null;

        // Jika gateway riil dikonfigurasi (misal Fonnte / WPPConnect / Generic Webhook)
        if ($provider !== 'mock_simulated' && !empty($apiUrl) && !empty($apiToken)) {
            try {
                $response = Http::timeout(10)
                    ->withHeaders([
                        'Authorization' => $apiToken,
                        'Accept' => 'application/json',
                    ])
                    ->post($apiUrl, [
                        'target' => $normalizedPhone,
                        'message' => $message,
                    ]);

                $providerResponse = $response->body();
                if (!$response->successful()) {
                    $status = 'failed';
                    $errorMessage = 'HTTP ' . $response->status() . ': ' . $response->body();
                }
            } catch (\Throwable $e) {
                $status = 'failed';
                $errorMessage = $e->getMessage();
                Log::error('WhatsApp Gateway Error: ' . $e->getMessage(), ['phone' => $normalizedPhone]);
            }
        } else {
            // Simulated Driver: Otomatis sukses untuk environment lokal / testing
            $providerResponse = json_encode([
                'status' => true,
                'driver' => 'mock_simulated',
                'timestamp' => now()->toIso8601String(),
            ]);
        }

        return WhatsappLog::create([
            'whatsapp_broadcast_id' => $broadcastId,
            'phone_number' => $normalizedPhone,
            'recipient_name' => $recipientName,
            'recipient_type' => $recipientType,
            'message_type' => $messageType,
            'message_body' => $message,
            'status' => $status,
            'provider' => $provider,
            'provider_response' => $providerResponse,
            'error_message' => $errorMessage,
            'related_id' => $relatedId,
            'related_type' => $relatedType,
            'sent_at' => $status === 'sent' ? now() : null,
        ]);
    }

    /**
     * Automatically dispatch attendance notification to student's parent/guardian.
     */
    public function dispatchAttendanceAlert(StudentAttendance $attendance): ?WhatsappLog
    {
        $student = $attendance->student ?: Student::find($attendance->student_id);
        if (!$student) {
            return null;
        }

        $parentPhone = $student->mother_phone
            ?: $student->father_phone
            ?: $student->guardian_phone
            ?: $student->emergency_contact_phone
            ?: $student->phone;

        if (empty($parentPhone)) {
            return null;
        }

        $parentName = $student->guardian_name ?: ($student->parents()->first()?->name ?? 'Orang Tua / Wali');
        $statusUpper = strtoupper($attendance->status);
        $dateFormatted = $attendance->date ? \Carbon\Carbon::parse($attendance->date)->translatedFormat('l, d F Y') : now()->translatedFormat('l, d F Y');
        $rawTime = $attendance->check_in ?? $attendance->scan_time;
        $scanTime = $rawTime ? substr((string) $rawTime, 0, 5) : now()->format('H:i');

        $schoolName = DB::table('settings')->where('key', 'school_name')->value('value') ?? 'Sistem Manajemen Sekolah';

        $body = "Yth. {$parentName},\n"
            . "Orang Tua/Wali dari ananda *{$student->name}* (NIS: {$student->nis}).\n\n"
            . "Kami menginformasikan catatan presensi ananda hari ini:\n"
            . "• Tanggal: {$dateFormatted}\n"
            . "• Status Presensi: *{$statusUpper}*\n"
            . "• Waktu Masuk: {$scanTime} WIB\n";

        if (!empty($attendance->notes)) {
            $body .= "• Catatan: {$attendance->notes}\n";
        }

        $body .= "\nTerima kasih atas kerja sama Bapak/Ibu dalam mendampingi kedisiplinan ananda.\n"
            . "- Bagian Kesiswaan & Tata Usaha {$schoolName}";

        return $this->sendDirectMessage(
            $parentPhone,
            $body,
            'attendance_alert',
            $parentName,
            'parent',
            $attendance->id,
            StudentAttendance::class
        );
    }

    /**
     * Dispatch tuition fee reminder notification to parent.
     */
    public function dispatchTuitionReminder(StudentInvoice $invoice, string $timing = 'due_date'): ?WhatsappLog
    {
        $student = $invoice->student ?: Student::find($invoice->student_id);
        if (!$student) {
            return null;
        }

        $parentPhone = $student->mother_phone
            ?: $student->father_phone
            ?: $student->guardian_phone
            ?: $student->phone;

        if (empty($parentPhone)) {
            return null;
        }

        $parentName = $student->guardian_name ?: ($student->parents()->first()?->name ?? 'Orang Tua / Wali');
        $tariffName = $invoice->title ?: ($invoice->feeTariff?->name ?? 'Biaya Pendidikan');
        $nominal = number_format((float) ($invoice->remaining_amount ?? $invoice->total_amount), 0, ',', '.');
        $dueDate = $invoice->due_date ? \Carbon\Carbon::parse($invoice->due_date)->translatedFormat('d F Y') : '-';

        $settings = DB::table('settings')->pluck('value', 'key')->all();
        $schoolName = $settings['school_name'] ?? 'Sistem Manajemen Sekolah';
        $bankInfo = $settings['finance_bank_accounts'] ?? 'Rekening Bank Sekolah';
        $className = $student->currentClass?->name ?? 'Siswa';

        $body = "Yth. {$parentName},\n"
            . "Orang Tua/Wali dari ananda *{$student->name}* ({$className}).\n\n"
            . "Pemberitahuan Tagihan Biaya Pendidikan:\n"
            . "• Nomor Tagihan: *{$invoice->invoice_number}*\n"
            . "• Pos Tagihan: {$tariffName}\n"
            . "• Total Tagihan: Rp {$nominal}\n"
            . "• Batas Jatuh Tempo: *{$dueDate}*\n"
            . "• Status: Belum Lunas\n\n"
            . "Pembayaran dapat disalurkan melalui transfer ke rekening institusi:\n"
            . "{$bankInfo}\n\n"
            . "Abaikan pesan ini apabila Bapak/Ibu telah melakukan penyelesaian administrasi.\n"
            . "- Bagian Keuangan {$schoolName}";

        return $this->sendDirectMessage(
            $parentPhone,
            $body,
            'tuition_reminder',
            $parentName,
            'parent',
            $invoice->id,
            StudentInvoice::class
        );
    }

    /**
     * Create a mass broadcast campaign.
     */
    public function createBroadcast(array $data, User $sender): WhatsappBroadcast
    {
        $targetAudience = $data['target_audience'] ?? 'all_parents';
        $targetClassId = !empty($data['target_class_id']) ? (int) $data['target_class_id'] : null;

        $recipientsCount = $this->resolveRecipientsCount($targetAudience, $targetClassId);

        return WhatsappBroadcast::create([
            'title' => $data['title'],
            'target_audience' => $targetAudience,
            'target_class_id' => $targetClassId,
            'message_template' => $data['message_template'],
            'total_recipients' => $recipientsCount,
            'total_sent' => 0,
            'total_failed' => 0,
            'status' => 'draft',
            'created_by' => $sender->id,
            'scheduled_at' => !empty($data['scheduled_at']) ? $data['scheduled_at'] : null,
        ]);
    }

    /**
     * Process and dispatch all messages for a broadcast campaign.
     */
    public function processBroadcast(WhatsappBroadcast $broadcast): WhatsappBroadcast
    {
        $broadcast->update(['status' => 'processing']);

        $recipients = $this->resolveRecipientsList($broadcast->target_audience, $broadcast->target_class_id);

        $schoolName = DB::table('settings')->where('key', 'school_name')->value('value') ?? 'Sekolah';
        $sentCount = 0;
        $failedCount = 0;

        foreach ($recipients as $recipient) {
            $personalizedBody = str_replace(
                ['{name}', '{school_name}'],
                [$recipient['name'], $schoolName],
                $broadcast->message_template
            );

            $log = $this->sendDirectMessage(
                $recipient['phone'],
                $personalizedBody,
                'broadcast',
                $recipient['name'],
                $recipient['type'] ?? 'parent',
                null,
                null,
                $broadcast->id
            );

            if ($log->status === 'sent') {
                $sentCount++;
            } else {
                $failedCount++;
            }
        }

        $broadcast->update([
            'status' => 'completed',
            'total_sent' => $sentCount,
            'total_failed' => $failedCount,
            'sent_at' => now(),
        ]);

        return $broadcast->fresh();
    }

    /**
     * Resolve target recipient contacts.
     */
    protected function resolveRecipientsList(string $audience, ?int $classId): array
    {
        $list = [];

        if (in_array($audience, ['all_parents', 'class_parents'])) {
            $query = Student::where('status', 'aktif')
                ->when($classId, fn ($q) => $q->where('current_class_id', $classId));

            foreach ($query->get() as $student) {
                $phone = $student->mother_phone ?: $student->father_phone ?: $student->guardian_phone ?: $student->phone;
                if (!empty($phone)) {
                    $list[] = [
                        'phone' => $phone,
                        'name' => $student->guardian_name ?: "Orang Tua {$student->name}",
                        'type' => 'parent',
                    ];
                }
            }
        } elseif ($audience === 'all_teachers') {
            $teachers = Employee::where('is_active', true)
                ->where(function ($q) {
                    $q->where('type', 'guru')->orWhereNull('type');
                })
                ->get();

            foreach ($teachers as $teacher) {
                $phone = $teacher->phone ?: '6281200000001';
                $list[] = [
                    'phone' => $phone,
                    'name' => $teacher->name,
                    'type' => 'employee',
                ];
            }
        }

        return $list;
    }

    /**
     * Count total target recipients.
     */
    protected function resolveRecipientsCount(string $audience, ?int $classId): int
    {
        if (in_array($audience, ['all_parents', 'class_parents'])) {
            return Student::where('status', 'aktif')
                ->when($classId, fn ($q) => $q->where('current_class_id', $classId))
                ->where(function ($q) {
                    $q->whereNotNull('mother_phone')
                        ->orWhereNotNull('father_phone')
                        ->orWhereNotNull('guardian_phone')
                        ->orWhereNotNull('phone');
                })
                ->count();
        }

        if ($audience === 'all_teachers') {
            return Employee::where('is_active', true)
                ->where(function ($q) {
                    $q->where('type', 'guru')->orWhereNull('type');
                })
                ->count();
        }

        return 0;
    }

    /**
     * Get dashboard overview for WhatsApp Gateway.
     */
    public function getGatewayDashboardData(array $filters = []): array
    {
        $settings = DB::table('settings')->pluck('value', 'key')->all();

        $config = [
            'provider' => $settings['whatsapp_provider'] ?? 'mock_simulated',
            'api_url' => $settings['whatsapp_api_url'] ?? '',
            'api_token' => !empty($settings['whatsapp_api_token']) ? '••••••••' . substr($settings['whatsapp_api_token'], -4) : '',
            'sender_number' => $settings['whatsapp_sender_number'] ?? '',
        ];

        $logsQuery = WhatsappLog::with('broadcast:id,title')
            ->when(!empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(!empty($filters['message_type']), fn ($q) => $q->where('message_type', $filters['message_type']))
            ->when(!empty($filters['search']), function ($q) use ($filters) {
                $search = $filters['search'];
                $q->where(function ($sq) use ($search) {
                    $sq->where('phone_number', 'like', "%{$search}%")
                        ->orWhere('recipient_name', 'like', "%{$search}%")
                        ->orWhere('message_body', 'like', "%{$search}%");
                });
            });

        $logs = $logsQuery->latest()->paginate(25);

        $broadcasts = WhatsappBroadcast::with('creator:id,name', 'targetClass:id,name')
            ->latest()
            ->limit(15)
            ->get();

        $classes = SchoolClass::orderBy('name')->get(['id', 'name']);

        $stats = [
            'total_messages' => WhatsappLog::count(),
            'total_sent' => WhatsappLog::where('status', 'sent')->count(),
            'total_failed' => WhatsappLog::where('status', 'failed')->count(),
            'total_broadcasts' => WhatsappBroadcast::count(),
        ];

        return [
            'config' => $config,
            'logs' => $logs,
            'broadcasts' => $broadcasts,
            'classes' => $classes,
            'filters' => $filters,
            'stats' => $stats,
        ];
    }

    /**
     * Update gateway configuration in settings table.
     */
    public function updateGatewayConfig(array $data): void
    {
        foreach ($data as $key => $value) {
            if ($value !== null) {
                DB::table('settings')->updateOrInsert(
                    ['key' => $key],
                    ['value' => (string) $value, 'updated_at' => now()]
                );
            }
        }
        \Illuminate\Support\Facades\Cache::forget('system_settings_all');
    }
}
