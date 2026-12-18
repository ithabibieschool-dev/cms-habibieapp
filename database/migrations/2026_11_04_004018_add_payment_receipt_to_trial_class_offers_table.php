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
            $table->string('payment_receipt_path')->nullable()->after('contract_signed_at');
            $table->text('initial_payment_notes')->nullable()->after('payment_receipt_path');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trial_class_offers', function (Blueprint $table) {
            $table->dropColumn(['payment_receipt_path', 'initial_payment_notes']);
        });
    }
};
