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
        Schema::create('trial_class_offers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trial_class_id')->constrained('trial_classes')->cascadeOnDelete();
            $table->string('offer_number', 50)->unique();
            $table->date('issue_date');
            $table->date('valid_until');

            // Biaya Standar
            $table->decimal('standard_entrance_fee', 14, 2)->default(0);
            $table->decimal('standard_monthly_spp', 14, 2)->default(0);
            $table->decimal('standard_uniform_book_fee', 14, 2)->default(0);

            // Hasil Negosiasi & Diskon
            $table->decimal('negotiated_entrance_fee', 14, 2)->default(0);
            $table->decimal('negotiated_monthly_spp', 14, 2)->default(0);
            $table->decimal('discount_amount', 14, 2)->default(0);
            $table->string('discount_notes')->nullable();

            // Skema Pembayaran Cicilan / Tunai
            $table->enum('payment_scheme', ['lunas_tunai', 'cicilan_3x', 'cicilan_6x', 'cicilan_12x', 'custom'])->default('lunas_tunai');
            $table->unsignedInteger('installment_count')->default(1);
            $table->json('installment_details')->nullable(); // detail nominal & due date per termin

            // Status Kesepakatan & Konversi
            $table->enum('negotiation_status', ['draft', 'dikirim', 'dalam_negosiasi', 'deal_disetujui', 'batal'])->default('draft');
            $table->text('negotiation_notes')->nullable();
            $table->date('deal_date')->nullable();
            $table->foreignId('converted_student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamps();

            $table->index(['negotiation_status', 'deal_date']);
            $table->index('offer_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trial_class_offers');
    }
};
