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
            $table->string('contract_file_path')->nullable()->after('deal_date');
            $table->timestamp('contract_signed_at')->nullable()->after('contract_file_path');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trial_class_offers', function (Blueprint $table) {
            $table->dropColumn(['contract_file_path', 'contract_signed_at']);
        });
    }
};
