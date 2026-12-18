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
        Schema::create('inter_account_loans', function (Blueprint $table) {
            $table->id();
            $table->string('loan_number', 50)->unique();
            $table->foreignId('creditor_cash_account_id')->constrained('cash_accounts')->cascadeOnDelete();
            $table->foreignId('debtor_cash_account_id')->constrained('cash_accounts')->cascadeOnDelete();
            $table->foreignId('expense_category_id')->nullable()->constrained('expense_categories')->nullOnDelete();
            $table->foreignId('expense_transaction_id')->nullable()->constrained('cash_transactions')->nullOnDelete();
            $table->foreignId('settlement_out_transaction_id')->nullable()->constrained('cash_transactions')->nullOnDelete();
            $table->foreignId('settlement_in_transaction_id')->nullable()->constrained('cash_transactions')->nullOnDelete();
            $table->decimal('amount', 15, 2);
            $table->decimal('paid_amount', 15, 2)->default(0);
            $table->date('loan_date');
            $table->date('settled_at')->nullable();
            $table->enum('status', ['unpaid', 'partial', 'paid'])->default('unpaid')->index();
            $table->text('description')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['creditor_cash_account_id', 'status']);
            $table->index(['debtor_cash_account_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inter_account_loans');
    }
};
