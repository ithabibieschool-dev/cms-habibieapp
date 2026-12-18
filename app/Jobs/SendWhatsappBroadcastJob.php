<?php

namespace App\Jobs;

use App\Models\WhatsappBroadcast;
use App\Services\WhatsappGatewayService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

class SendWhatsappBroadcastJob implements ShouldQueue
{
    use Queueable, InteractsWithQueue, SerializesModels;

    /**
     * The number of times the job may be attempted.
     *
     * @var int
     */
    public $tries = 3;

    /**
     * The number of seconds the job can run before timing out.
     *
     * @var int
     */
    public $timeout = 600;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public WhatsappBroadcast $broadcast
    ) {}

    /**
     * Execute the job.
     */
    public function handle(WhatsappGatewayService $gatewayService): void
    {
        $gatewayService->processBroadcast($this->broadcast);
    }

    /**
     * Handle a job failure.
     */
    public function failed(?Throwable $exception): void
    {
        $this->broadcast->update([
            'status' => 'draft',
        ]);
    }
}

