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
        if (Schema::hasTable('student_attendances')) {
            Schema::table('student_attendances', function (Blueprint $table) {
                $table->index(['date', 'status'], 'idx_std_att_date_status');
                $table->index(['student_id', 'academic_year_id', 'attendance_type', 'status'], 'idx_std_att_std_ay_type_status');
            });
        }

        if (Schema::hasTable('student_payments')) {
            Schema::table('student_payments', function (Blueprint $table) {
                $table->index(['payment_date'], 'idx_std_pay_payment_date');
            });
        }

        if (Schema::hasTable('student_invoices')) {
            Schema::table('student_invoices', function (Blueprint $table) {
                $table->index(['status', 'due_date'], 'idx_std_inv_status_due_date');
                $table->index(['invoice_date', 'status'], 'idx_std_inv_inv_date_status');
                $table->index(['student_id', 'fee_tariff_id', 'period'], 'idx_std_inv_std_tariff_period');
            });
        }

        if (Schema::hasTable('cash_transactions')) {
            Schema::table('cash_transactions', function (Blueprint $table) {
                $table->index(['type', 'transaction_date', 'source_type'], 'idx_cash_trx_type_date_source');
            });
        }

        if (Schema::hasTable('students')) {
            Schema::table('students', function (Blueprint $table) {
                $table->index(['status', 'current_class_id', 'name'], 'idx_students_status_class_name');
                $table->index(['nik'], 'idx_students_nik');
            });
        }

        if (Schema::hasTable('class_enrollments')) {
            Schema::table('class_enrollments', function (Blueprint $table) {
                $table->index(['school_class_id', 'status', 'student_id'], 'idx_cls_enr_class_status_student');
            });
        }

        if (Schema::hasTable('teaching_schedules')) {
            Schema::table('teaching_schedules', function (Blueprint $table) {
                $table->index(['academic_year_id', 'is_active', 'day_of_week', 'start_time'], 'idx_tch_sched_ay_active_day_start');
            });
        }

        if (Schema::hasTable('employees')) {
            Schema::table('employees', function (Blueprint $table) {
                $table->index(['is_active', 'type', 'name'], 'idx_employees_active_type_name');
            });
        }

        if (Schema::hasTable('assignment_submissions')) {
            Schema::table('assignment_submissions', function (Blueprint $table) {
                $table->index(['student_id', 'score', 'updated_at'], 'idx_asg_sub_student_score_updated');
                $table->index(['score', 'created_at'], 'idx_asg_sub_score_created');
            });
        }

        if (Schema::hasTable('audit_logs')) {
            Schema::table('audit_logs', function (Blueprint $table) {
                $table->index(['created_at'], 'idx_audit_logs_created_at');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('student_attendances')) {
            Schema::table('student_attendances', function (Blueprint $table) {
                $table->dropIndex('idx_std_att_date_status');
                $table->dropIndex('idx_std_att_std_ay_type_status');
            });
        }

        if (Schema::hasTable('student_payments')) {
            Schema::table('student_payments', function (Blueprint $table) {
                $table->dropIndex('idx_std_pay_payment_date');
            });
        }

        if (Schema::hasTable('student_invoices')) {
            Schema::table('student_invoices', function (Blueprint $table) {
                $table->dropIndex('idx_std_inv_status_due_date');
                $table->dropIndex('idx_std_inv_inv_date_status');
                $table->dropIndex('idx_std_inv_std_tariff_period');
            });
        }

        if (Schema::hasTable('cash_transactions')) {
            Schema::table('cash_transactions', function (Blueprint $table) {
                $table->dropIndex('idx_cash_trx_type_date_source');
            });
        }

        if (Schema::hasTable('students')) {
            Schema::table('students', function (Blueprint $table) {
                $table->dropIndex('idx_students_status_class_name');
                $table->dropIndex('idx_students_nik');
            });
        }

        if (Schema::hasTable('class_enrollments')) {
            Schema::table('class_enrollments', function (Blueprint $table) {
                $table->dropIndex('idx_cls_enr_class_status_student');
            });
        }

        if (Schema::hasTable('teaching_schedules')) {
            Schema::table('teaching_schedules', function (Blueprint $table) {
                $table->dropIndex('idx_tch_sched_ay_active_day_start');
            });
        }

        if (Schema::hasTable('employees')) {
            Schema::table('employees', function (Blueprint $table) {
                $table->dropIndex('idx_employees_active_type_name');
            });
        }

        if (Schema::hasTable('assignment_submissions')) {
            Schema::table('assignment_submissions', function (Blueprint $table) {
                $table->dropIndex('idx_asg_sub_student_score_updated');
                $table->dropIndex('idx_asg_sub_score_created');
            });
        }

        if (Schema::hasTable('audit_logs')) {
            Schema::table('audit_logs', function (Blueprint $table) {
                $table->dropIndex('idx_audit_logs_created_at');
            });
        }
    }
};
