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
        Schema::create('student_branch_transfers', function (Blueprint $table) {
            $table->id();
            $table->string('transfer_number', 50)->unique();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('from_branch_id')->constrained('school_branches')->cascadeOnDelete();
            $table->foreignId('to_branch_id')->constrained('school_branches')->cascadeOnDelete();
            $table->foreignId('from_class_id')->nullable()->constrained('school_classes')->nullOnDelete();
            $table->foreignId('to_class_id')->nullable()->constrained('school_classes')->nullOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();

            $table->date('effective_date');
            $table->text('reason');
            $table->string('supporting_document_path')->nullable();

            // Status alur approval
            $table->enum('status', [
                'menunggu_persetujuan_asal',
                'menunggu_persetujuan_tujuan',
                'menunggu_persetujuan_pusat',
                'disetujui',
                'ditolak',
                'dibatalkan',
            ])->default('menunggu_persetujuan_asal');

            $table->text('notes')->nullable();
            $table->foreignId('requested_by')->nullable()->constrained('users')->nullOnDelete();

            // Approval Cabang Asal
            $table->foreignId('origin_approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('origin_approved_at')->nullable();
            $table->text('origin_notes')->nullable();

            // Approval Cabang Tujuan
            $table->foreignId('destination_approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('destination_approved_at')->nullable();
            $table->text('destination_notes')->nullable();

            // Approval Pusat / Yayasan
            $table->foreignId('central_approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('central_approved_at')->nullable();
            $table->text('central_notes')->nullable();

            $table->text('rejection_reason')->nullable();
            $table->foreignId('rejected_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('rejected_at')->nullable();

            $table->timestamps();

            // Index performa query
            $table->index(['status', 'effective_date']);
            $table->index(['from_branch_id', 'status']);
            $table->index(['to_branch_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_branch_transfers');
    }
};

