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
        Schema::create('student_invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('fee_tariff_id')->nullable()->constrained('fee_tariffs')->nullOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            
            // Nomor invoice unik (contoh: INV-202610-0001)
            $table->string('invoice_number', 50)->unique();
            $table->string('title'); // Contoh: SPP Bulan Oktober 2026 atau Modul Semester Ganjil
            $table->string('period', 20)->nullable(); // Format: YYYY-MM (misal: 2026-10) untuk kemudahan filter SPP bulanan

            // Tanggal
            $table->date('invoice_date');
            $table->date('due_date');

            // Nominal
            $table->decimal('total_amount', 12, 2);
            $table->decimal('paid_amount', 12, 2)->default(0);
            $table->decimal('remaining_amount', 12, 2);

            // Status
            $table->enum('status', [
                'belum_bayar',
                'sebagian',
                'lunas',
                'batal',
            ])->default('belum_bayar');

            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['student_id', 'status']);
            $table->index(['period', 'status']);
            $table->index(['due_date', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_invoices');
    }
};
