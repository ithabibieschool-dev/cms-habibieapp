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
        // 1. Tambahkan custom_fee_items pada trial_class_offers
        if (Schema::hasTable('trial_class_offers')) {
            Schema::table('trial_class_offers', function (Blueprint $table) {
                if (!Schema::hasColumn('trial_class_offers', 'custom_fee_items')) {
                    $table->json('custom_fee_items')->nullable()->after('standard_uniform_book_fee');
                }
            });
        }

        // 2. Tambahkan cash_account_id dan income_category_id pada student_invoices
        if (Schema::hasTable('student_invoices')) {
            Schema::table('student_invoices', function (Blueprint $table) {
                if (!Schema::hasColumn('student_invoices', 'cash_account_id')) {
                    $table->foreignId('cash_account_id')->nullable()->after('academic_year_id')->constrained('cash_accounts')->nullOnDelete();
                }
                if (!Schema::hasColumn('student_invoices', 'income_category_id')) {
                    $table->foreignId('income_category_id')->nullable()->after('cash_account_id')->constrained('income_categories')->nullOnDelete();
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('trial_class_offers')) {
            Schema::table('trial_class_offers', function (Blueprint $table) {
                if (Schema::hasColumn('trial_class_offers', 'custom_fee_items')) {
                    $table->dropColumn('custom_fee_items');
                }
            });
        }

        if (Schema::hasTable('student_invoices')) {
            Schema::table('student_invoices', function (Blueprint $table) {
                if (Schema::hasColumn('student_invoices', 'cash_account_id')) {
                    $table->dropConstrainedForeignId('cash_account_id');
                }
                if (Schema::hasColumn('student_invoices', 'income_category_id')) {
                    $table->dropConstrainedForeignId('income_category_id');
                }
            });
        }
    }
};

