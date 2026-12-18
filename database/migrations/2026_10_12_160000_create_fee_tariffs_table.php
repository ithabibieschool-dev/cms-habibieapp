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
        Schema::create('fee_tariffs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->foreignId('grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
            
            // Identitas & Tipe Tarif
            $table->string('name'); // Contoh: SPP Bulanan Jenjang SMP Homeschooling
            $table->string('code', 50)->unique(); // Contoh: SPP-SMP-HS-2026
            $table->enum('fee_type', [
                'spp_bulanan',
                'uang_gedung',
                'modul_buku',
                'biaya_ujian',
                'kegiatan',
                'lainnya',
            ])->default('spp_bulanan');
            
            // Target Jalur Belajar & Siklus
            $table->enum('learning_type', ['semua', 'reguler', 'homeschooling'])->default('semua');
            $table->enum('billing_cycle', ['bulanan', 'semester', 'tahunan', 'sekali_bayar'])->default('bulanan');
            
            // Nominal Tarif Tagihan
            $table->decimal('amount', 12, 2); // Nilai nominal rupiah
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->index(['fee_type', 'is_active']);
            $table->index(['learning_type', 'grade_level_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fee_tariffs');
    }
};
