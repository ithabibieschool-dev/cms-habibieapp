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
        Schema::table('payroll_slips', function (Blueprint $table) {
            $table->foreignId('cash_transaction_id')->nullable()->after('employee_snapshot')->constrained('cash_transactions')->nullOnDelete();
            $table->timestamp('paid_at')->nullable()->after('cash_transaction_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payroll_slips', function (Blueprint $table) {
            $table->dropForeign(['cash_transaction_id']);
            $table->dropColumn(['cash_transaction_id', 'paid_at']);
        });
    }
};

