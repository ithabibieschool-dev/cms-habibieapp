<?php

namespace App\Console\Commands;

use App\Models\StudentInvoice;
use Illuminate\Console\Command;

class ProcessMonthlyBillingCommand extends Command
{
    protected $signature = 'finance:process-monthly-billing {--late-fee=25000 : Nominal denda keterlambatan per invoice}';

    protected $description = 'Tandai invoice jatuh tempo sebagai terlambat dan terapkan denda keterlambatan otomatis.';

    public function handle(): int
    {
        $fee = (float) $this->option('late-fee');
        $today = now()->toDateString();

        $overdue = StudentInvoice::whereIn('status', ['belum_bayar', 'sebagian'])
            ->whereDate('due_date', '<', $today)
            ->whereNull('late_fee_applied_at')
            ->get();

        $count = 0;
        foreach ($overdue as $invoice) {
            $invoice->update([
                'status' => 'terlambat',
                'late_fee_amount' => $fee,
                'total_amount' => (float) $invoice->total_amount + $fee,
                'remaining_amount' => (float) $invoice->remaining_amount + $fee,
                'late_fee_applied_at' => now(),
            ]);
            $count++;
        }

        $this->info("Selesai memproses {$count} tagihan jatuh tempo.");

        return self::SUCCESS;
    }
}
