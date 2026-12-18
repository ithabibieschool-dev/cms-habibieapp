<?php

namespace App\Http\Controllers;

use App\Http\Requests\SendWhatsappTestMessageRequest;
use App\Http\Requests\StoreWhatsappBroadcastRequest;
use App\Http\Requests\UpdateWhatsappConfigRequest;
use App\Jobs\SendWhatsappBroadcastJob;
use App\Models\AuditLog;
use App\Models\StudentInvoice;
use App\Models\WhatsappBroadcast;
use App\Services\WhatsappGatewayService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WhatsappGatewayController extends Controller
{
    public function __construct(
        protected WhatsappGatewayService $waService
    ) {}

    public function index(Request $request): Response
    {
        $filters = [
            'status' => $request->query('status'),
            'message_type' => $request->query('message_type'),
            'search' => $request->query('search'),
        ];

        $data = $this->waService->getGatewayDashboardData($filters);

        return Inertia::render('WhatsappGateway/Index', array_merge($data, [
            'activeTab' => $request->query('tab', 'broadcasts'),
        ]));
    }

    public function updateConfig(UpdateWhatsappConfigRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->waService->updateGatewayConfig($validated);

        return redirect()->back()->with('success', 'Konfigurasi WhatsApp Gateway berhasil diperbarui.');
    }

    public function sendTestMessage(SendWhatsappTestMessageRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $log = $this->waService->sendDirectMessage(
            $validated['phone'],
            $validated['message'],
            'system_notice',
            'Tes Gateway'
        );

        if ($log->status === 'sent') {
            return redirect()->back()->with('success', "Pesan tes WhatsApp berhasil dikirim ke {$log->phone_number}.");
        }

        return redirect()->back()->with('error', "Gagal mengirim pesan tes: {$log->error_message}");
    }

    public function storeBroadcast(StoreWhatsappBroadcastRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $broadcast = $this->waService->createBroadcast($validated, $request->user());

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'action' => 'create',
            'module' => 'whatsapp_gateway',
            'description' => "Membuat kampanye siaran WhatsApp \"{$broadcast->title}\" (Estimasi {$broadcast->total_recipients} penerima)",
            'ip_address' => $request->ip(),
        ]);

        return redirect()->back()->with(
            'success',
            "Kampanye siaran \"{$broadcast->title}\" berhasil dibuat dengan {$broadcast->total_recipients} target penerima."
        );
    }

    public function processBroadcast(WhatsappBroadcast $broadcast): RedirectResponse
    {
        SendWhatsappBroadcastJob::dispatch($broadcast);

        return redirect()->back()->with(
            'success',
            "Kampanye siaran \"{$broadcast->title}\" berhasil dijadwalkan dan sedang diproses di latar belakang."
        );
    }

    public function sendInvoiceReminder(StudentInvoice $invoice): RedirectResponse
    {
        $log = $this->waService->dispatchTuitionReminder($invoice);

        if (!$log) {
            return redirect()->back()->with('error', 'Nomor kontak WhatsApp orang tua tidak ditemukan pada profil siswa.');
        }

        if ($log->status === 'sent') {
            return redirect()->back()->with(
                'success',
                "Pengingat tagihan #{$invoice->invoice_number} berhasil dikirim ke nomor WhatsApp orang tua ({$log->phone_number})."
            );
        }

        return redirect()->back()->with('error', "Gagal mengirim pesan WhatsApp: {$log->error_message}");
    }
}
