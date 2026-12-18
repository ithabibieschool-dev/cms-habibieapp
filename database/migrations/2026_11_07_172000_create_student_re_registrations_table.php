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
        Schema::create('student_re_registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('from_academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('to_academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('from_class_id')->nullable()->constrained('school_classes')->nullOnDelete();
            $table->foreignId('to_class_id')->nullable()->constrained('school_classes')->nullOnDelete();

            // Status Akademik
            $table->enum('academic_status', [
                'naik_kelas',
                'tinggal_kelas',
                'lulus',
                'mutasi_keluar',
            ])->default('naik_kelas');

            // Status Kelayakan Keuangan (Financial Clearance)
            $table->enum('financial_status', [
                'cleared',
                'pending',
                'dispensation',
            ])->default('pending');

            $table->unsignedInteger('unpaid_invoices_count')->default(0);
            $table->decimal('total_arrears_amount', 14, 2)->default(0);

            // Kolom Dispensasi Khusus (Bila Ada Tunggakan)
            $table->text('dispensation_reason')->nullable();
            $table->string('dispensation_document')->nullable();
            $table->date('dispensation_target_date')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();

            // Status Siklus Pendaftaran Ulang
            $table->enum('registration_status', [
                'draft',
                'ready_for_class',
                'completed',
                'cancelled',
            ])->default('draft');

            $table->text('notes')->nullable();
            $table->foreignId('processed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            // Index dengan nama pendek agar kompatibel dengan limit 64 karakter MySQL
            $table->unique(
                ['student_id', 'to_academic_year_id'],
                'uq_srr_student_year'
            );
            $table->index(['from_academic_year_id', 'to_academic_year_id'], 'idx_srr_academic_years');
            $table->index(['financial_status', 'registration_status'], 'idx_srr_statuses');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_re_registrations');
    }
};
