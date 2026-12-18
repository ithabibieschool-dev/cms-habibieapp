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
        // 1. Konfigurasi Kompensasi & Aturan Potongan per Pegawai
        Schema::create('employee_payroll_configs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->unique()->constrained('employees')->cascadeOnDelete();

            // Skema Kompensasi Dasar
            $table->decimal('base_salary', 15, 2)->default(0);
            $table->decimal('teaching_rate_per_hour', 15, 2)->default(0);
            $table->decimal('transport_allowance', 15, 2)->default(0);
            $table->decimal('meal_allowance', 15, 2)->default(0);
            $table->decimal('position_allowance', 15, 2)->default(0);
            $table->decimal('other_allowance', 15, 2)->default(0);

            // Aturan Potongan Otomatis
            $table->decimal('late_deduction_per_day', 15, 2)->default(0);
            $table->decimal('absent_deduction_per_day', 15, 2)->default(0);
            $table->decimal('bpjs_or_tax_deduction', 15, 2)->default(0);

            // Informasi Rekening Penerima
            $table->string('bank_name', 50)->nullable();
            $table->string('bank_account_number', 50)->nullable();
            $table->string('bank_account_holder', 100)->nullable();

            $table->timestamps();
        });

        // 2. Kasbon / Pinjaman Karyawan
        Schema::create('employee_cash_advances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->date('advance_date');
            $table->decimal('amount', 15, 2);
            $table->decimal('remaining_amount', 15, 2);
            $table->decimal('monthly_deduction', 15, 2);
            $table->enum('status', ['active', 'paid_off', 'cancelled'])->default('active');
            $table->foreignId('cash_transaction_id')->nullable()->constrained('cash_transactions')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['employee_id', 'status']);
        });

        // 3. Periode Eksekusi Penggajian Bulanan (Payroll Runs)
        Schema::create('payroll_runs', function (Blueprint $table) {
            $table->id();
            $table->string('period_code', 30)->unique();
            $table->unsignedTinyInteger('month');
            $table->unsignedSmallInteger('year');
            $table->date('period_start_date');
            $table->date('period_end_date');
            $table->enum('status', ['draft', 'published', 'paid'])->default('draft');
            $table->unsignedInteger('total_employees')->default(0);
            $table->decimal('total_gross_amount', 15, 2)->default(0);
            $table->decimal('total_deduction_amount', 15, 2)->default(0);
            $table->decimal('total_net_amount', 15, 2)->default(0);

            // Integrasi Penyerapan ke Buku Besar Kas
            $table->foreignId('cash_account_id')->nullable()->constrained('cash_accounts')->nullOnDelete();
            $table->foreignId('expense_category_id')->nullable()->constrained('expense_categories')->nullOnDelete();
            $table->foreignId('cash_transaction_id')->nullable()->constrained('cash_transactions')->nullOnDelete();

            $table->foreignId('processed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('paid_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['month', 'year']);
            $table->index(['status', 'year', 'month']);
        });

        // 4. Slip Gaji Individual per Pegawai (Payroll Slips)
        Schema::create('payroll_slips', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payroll_run_id')->constrained('payroll_runs')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->string('slip_number', 50)->unique();

            // Rekap Kehadiran & Jam Mengajar Riil
            $table->unsignedSmallInteger('present_days')->default(0);
            $table->unsignedSmallInteger('late_days')->default(0);
            $table->unsignedSmallInteger('absent_days')->default(0);
            $table->unsignedSmallInteger('leave_days')->default(0);
            $table->decimal('teaching_hours', 6, 2)->default(0);

            // Rincian Pendapatan (Earnings)
            $table->decimal('base_salary', 15, 2)->default(0);
            $table->decimal('teaching_rate_per_hour', 15, 2)->default(0);
            $table->decimal('teaching_honor_amount', 15, 2)->default(0);
            $table->decimal('transport_allowance', 15, 2)->default(0);
            $table->decimal('meal_allowance', 15, 2)->default(0);
            $table->decimal('position_allowance', 15, 2)->default(0);
            $table->decimal('other_allowance', 15, 2)->default(0);
            $table->decimal('performance_bonus', 15, 2)->default(0);
            $table->string('bonus_notes', 255)->nullable();
            $table->decimal('gross_amount', 15, 2)->default(0);

            // Rincian Potongan (Deductions)
            $table->decimal('late_deduction', 15, 2)->default(0);
            $table->decimal('absent_deduction', 15, 2)->default(0);
            $table->decimal('cash_advance_deduction', 15, 2)->default(0);
            $table->decimal('bpjs_or_tax_deduction', 15, 2)->default(0);
            $table->decimal('other_deduction', 15, 2)->default(0);
            $table->string('deduction_notes', 255)->nullable();
            $table->decimal('total_deduction', 15, 2)->default(0);

            // Take Home Pay & Snapshot
            $table->decimal('net_amount', 15, 2)->default(0);
            $table->json('employee_snapshot')->nullable();
            $table->enum('status', ['draft', 'published', 'paid'])->default('draft');
            $table->timestamps();

            $table->unique(['payroll_run_id', 'employee_id']);
            $table->index(['employee_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payroll_slips');
        Schema::dropIfExists('payroll_runs');
        Schema::dropIfExists('employee_cash_advances');
        Schema::dropIfExists('employee_payroll_configs');
    }
};
