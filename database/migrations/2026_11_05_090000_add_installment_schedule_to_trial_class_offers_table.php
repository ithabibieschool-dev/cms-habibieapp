<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('trial_class_offers', function (Blueprint $table) {
            $table->string('installment_start_month', 7)->nullable()->after('down_payment')
                ->comment('Bulan mulai angsuran cicilan, format YYYY-MM, contoh: 2026-08');
            $table->unsignedTinyInteger('installment_due_day')->nullable()->default(10)->after('installment_start_month')
                ->comment('Tanggal jatuh tempo per bulan untuk angsuran cicilan (1-28/31)');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trial_class_offers', function (Blueprint $table) {
            $table->dropColumn(['installment_start_month', 'installment_due_day']);
        });
    }
};

