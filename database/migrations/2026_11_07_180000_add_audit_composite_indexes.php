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
        $indexes = [
            'students' => [
                'idx_students_status_class' => ['status', 'current_class_id'],
                'idx_students_status_learning' => ['status', 'learning_type'],
            ],
            'student_invoices' => [
                'idx_invoices_student_status' => ['student_id', 'status'],
                'idx_invoices_year_status' => ['academic_year_id', 'status'],
                'idx_invoices_status_duedate' => ['status', 'due_date'],
            ],
            'student_payments' => [
                'idx_payments_payment_date' => ['payment_date'],
            ],
            'cash_transactions' => [
                'idx_cashtx_type_date' => ['type', 'transaction_date'],
                'idx_cashtx_account_date' => ['cash_account_id', 'transaction_date'],
            ],
            'student_attendances' => [
                'idx_stu_att_class_date' => ['school_class_id', 'date'],
            ],
        ];

        foreach ($indexes as $tableName => $tableIndexes) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }

            foreach ($tableIndexes as $indexName => $columns) {
                try {
                    Schema::table($tableName, function (Blueprint $table) use ($columns, $indexName) {
                        $table->index($columns, $indexName);
                    });
                } catch (\Throwable $e) {
                    // Index may already exist
                }
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $indexes = [
            'students' => ['idx_students_status_class', 'idx_students_status_learning'],
            'student_invoices' => ['idx_invoices_student_status', 'idx_invoices_year_status', 'idx_invoices_status_duedate'],
            'student_payments' => ['idx_payments_payment_date'],
            'cash_transactions' => ['idx_cashtx_type_date', 'idx_cashtx_account_date'],
            'student_attendances' => ['idx_stu_att_class_date'],
        ];

        foreach ($indexes as $tableName => $indexNames) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }

            foreach ($indexNames as $indexName) {
                try {
                    Schema::table($tableName, function (Blueprint $table) use ($indexName) {
                        $table->dropIndex($indexName);
                    });
                } catch (\Throwable $e) {
                    // Ignore if already dropped
                }
            }
        }
    }
};

