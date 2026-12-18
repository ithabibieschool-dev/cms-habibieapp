<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cash_transactions', function (Blueprint $table) {
            $table->string('source_type', 40)->default('operational')->change();
        });
    }

    public function down(): void
    {
        Schema::table('cash_transactions', function (Blueprint $table) {
            $table->enum('source_type', [
                'student_billing',
                'operational',
                'donation_grant',
                'asset_purchase',
                'payroll',
                'other',
            ])->default('operational')->change();
        });
    }
};
