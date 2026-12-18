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
        Schema::create('student_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_invoice_id')->constrained('student_invoices')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();

            // Nomor kuitansi / pembayaran (contoh: KWT-202610-0001)
            $table->string('payment_number', 50)->unique();
            $table->date('payment_date');
            $table->decimal('amount', 12, 2);

            $table->enum('payment_method', [
                'tunai',
                'transfer_bank',
                'qris',
                'lainnya',
            ])->default('tunai');

            $table->string('reference_number')->nullable(); // Nomor referensi transfer/transaksi
            $table->string('receipt_file')->nullable(); // URL/path bukti pembayaran jika ada
            $table->text('notes')->nullable();

            $table->timestamps();

            $table->index(['student_invoice_id', 'payment_date']);
            $table->index(['student_id', 'payment_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_payments');
    }
};
