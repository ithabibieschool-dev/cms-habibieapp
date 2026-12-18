<?php

namespace App\Console\Commands;

use App\Services\BillingPaymentService;
use Illuminate\Console\Command;

class GenerateMonthlyInvoicesCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'billing:generate-monthly';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Menerbitkan otomatis tagihan bulanan (SPP, dll.) yang telah memasuki tanggal penagihan';

    /**
     * Execute the console command.
     */
    public function handle(BillingPaymentService $billingService): int
    {
        $generated = $billingService->syncDueMonthlyInvoices();
        $this->info("Sinkronisasi tagihan bulanan selesai. {$generated} tagihan baru diterbitkan.");

        return self::SUCCESS;
    }
}
