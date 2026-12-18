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
        Schema::table('expense_categories', function (Blueprint $table) {
            if (!Schema::hasColumn('expense_categories', 'default_cash_account_id')) {
                $table->foreignId('default_cash_account_id')
                    ->nullable()
                    ->after('type')
                    ->constrained('cash_accounts')
                    ->nullOnDelete();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('expense_categories', function (Blueprint $table) {
            if (Schema::hasColumn('expense_categories', 'default_cash_account_id')) {
                $table->dropForeign(['default_cash_account_id']);
                $table->dropColumn('default_cash_account_id');
            }
        });
    }
};
