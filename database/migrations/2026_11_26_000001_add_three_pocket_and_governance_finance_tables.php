<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['cash_accounts', 'fee_tariffs', 'student_invoices', 'cash_transactions'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                if (!Schema::hasColumn($tableName, 'fund_pocket')) {
                    $table->string('fund_pocket', 30)->nullable();
                }
                if (!Schema::hasColumn($tableName, 'entity_scope')) {
                    $table->string('entity_scope', 30)->default('yayasan');
                }
            });
        }

        Schema::table('student_invoices', function (Blueprint $table) {
            if (!Schema::hasColumn('student_invoices', 'late_fee_amount')) {
                $table->decimal('late_fee_amount', 15, 2)->default(0);
            }
            if (!Schema::hasColumn('student_invoices', 'late_fee_applied_at')) {
                $table->timestamp('late_fee_applied_at')->nullable();
            }
        });

        Schema::create('partner_fee_settlements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('extracurricular_id')->nullable()->constrained('extracurriculars')->nullOnDelete();
            $table->string('partner_name');
            $table->foreignId('partner_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('period_month', 20);
            $table->unsignedInteger('total_participants')->default(0);
            $table->decimal('gross_revenue', 15, 2)->default(0);
            $table->decimal('partner_share_percent', 5, 2)->default(70);
            $table->decimal('partner_fee_amount', 15, 2)->default(0);
            $table->decimal('school_share_amount', 15, 2)->default(0);
            $table->foreignId('cash_account_id')->nullable()->constrained('cash_accounts')->nullOnDelete();
            $table->string('status', 20)->default('pending');
            $table->timestamp('paid_at')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('expense_reimbursements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->foreignId('expense_category_id')->nullable()->constrained('expense_categories')->nullOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->decimal('amount', 15, 2);
            $table->date('expense_date');
            $table->string('receipt_path')->nullable();
            $table->string('status', 20)->default('pending');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->foreignId('cash_account_id')->nullable()->constrained('cash_accounts')->nullOnDelete();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('expense_reimbursements');
        Schema::dropIfExists('partner_fee_settlements');

        Schema::table('student_invoices', function (Blueprint $table) {
            foreach (['late_fee_amount', 'late_fee_applied_at'] as $col) {
                if (Schema::hasColumn('student_invoices', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        foreach (['cash_accounts', 'fee_tariffs', 'student_invoices', 'cash_transactions'] as $tableName) {
            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                foreach (['fund_pocket', 'entity_scope'] as $col) {
                    if (Schema::hasColumn($tableName, $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
