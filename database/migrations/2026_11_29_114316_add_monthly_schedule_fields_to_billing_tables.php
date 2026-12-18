<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fee_tariffs', function (Blueprint $table) {
            $table->unsignedTinyInteger('billing_day')->nullable()->after('billing_cycle');
            $table->unsignedTinyInteger('due_day')->nullable()->after('billing_day');
            $table->boolean('auto_generate')->default(true)->after('due_day');
        });

        Schema::table('admission_fee_components', function (Blueprint $table) {
            $table->unsignedTinyInteger('billing_day')->nullable()->after('billing_cycle');
            $table->unsignedTinyInteger('due_day')->nullable()->after('billing_day');
            $table->boolean('auto_generate')->default(true)->after('due_day');
        });

        Schema::table('student_invoices', function (Blueprint $table) {
            $table->foreignId('admission_fee_component_id')
                ->nullable()
                ->after('fee_tariff_id')
                ->constrained('admission_fee_components')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('student_invoices', function (Blueprint $table) {
            $table->dropConstrainedForeignId('admission_fee_component_id');
        });

        Schema::table('admission_fee_components', function (Blueprint $table) {
            $table->dropColumn(['billing_day', 'due_day', 'auto_generate']);
        });

        Schema::table('fee_tariffs', function (Blueprint $table) {
            $table->dropColumn(['billing_day', 'due_day', 'auto_generate']);
        });
    }
};
