<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('extracurriculars', function (Blueprint $table) {
            $table->string('billing_type', 20)->default('gratis')->after('quota');
            $table->decimal('fee_amount', 15, 2)->default(0)->after('billing_type');
            $table->unsignedTinyInteger('billing_day')->nullable()->default(1)->after('fee_amount');
            $table->unsignedTinyInteger('due_day')->nullable()->default(10)->after('billing_day');
            $table->foreignId('cash_account_id')->nullable()->after('due_day')->constrained('cash_accounts')->nullOnDelete();
            $table->foreignId('income_category_id')->nullable()->after('cash_account_id')->constrained('income_categories')->nullOnDelete();
        });

        Schema::table('student_invoices', function (Blueprint $table) {
            $table->foreignId('extracurricular_id')
                ->nullable()
                ->after('admission_fee_component_id')
                ->constrained('extracurriculars')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('student_invoices', function (Blueprint $table) {
            $table->dropConstrainedForeignId('extracurricular_id');
        });

        Schema::table('extracurriculars', function (Blueprint $table) {
            $table->dropConstrainedForeignId('income_category_id');
            $table->dropConstrainedForeignId('cash_account_id');
            $table->dropColumn(['billing_type', 'fee_amount', 'billing_day', 'due_day']);
        });
    }
};
