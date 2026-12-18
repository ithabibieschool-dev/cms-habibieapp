<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('trial_class_offers', function (Blueprint $table) {
            $table->decimal('down_payment', 14, 2)->default(0)->after('installment_count');
        });
    }

    public function down(): void
    {
        Schema::table('trial_class_offers', function (Blueprint $table) {
            $table->dropColumn('down_payment');
        });
    }
};

