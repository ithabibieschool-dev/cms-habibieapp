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
        Schema::create('inventory_items', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('name', 150);
            $table->string('category', 50)->default('alat_lab'); // alat_lab, elektronik_it, buku_referensi, alat_olahraga, alat_kesenian, furnitur_sarpras, lainnya
            $table->string('brand', 100)->nullable();
            $table->foreignId('room_id')->nullable()->constrained('rooms')->nullOnDelete();
            $table->unsignedInteger('total_quantity')->default(1);
            $table->unsignedInteger('available_quantity')->default(1);
            $table->string('unit', 30)->default('Unit'); // Unit, Set, Pcs, Eksemplar
            $table->string('condition', 30)->default('baik'); // baik, rusak_ringan, rusak_berat, dalam_perbaikan
            $table->date('acquisition_date')->nullable();
            $table->decimal('unit_price', 15, 2)->default(0);
            $table->unsignedInteger('maintenance_interval_days')->nullable();
            $table->date('last_maintenance_date')->nullable();
            $table->date('next_maintenance_date')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['category', 'condition']);
            $table->index('next_maintenance_date');
        });

        Schema::create('inventory_loans', function (Blueprint $table) {
            $table->id();
            $table->string('loan_code', 40)->unique();
            $table->foreignId('inventory_item_id')->constrained('inventory_items')->cascadeOnDelete();
            $table->string('borrower_type', 20)->default('pegawai'); // pegawai, siswa
            $table->foreignId('employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->string('borrower_name', 150);
            $table->unsignedInteger('quantity')->default(1);
            $table->string('purpose', 255);
            $table->date('loan_date');
            $table->date('due_date');
            $table->timestamp('returned_at')->nullable();
            $table->string('status', 30)->default('dipinjam'); // dipinjam, dikembalikan, terlambat
            $table->string('return_condition', 30)->nullable(); // baik, rusak_ringan, rusak_berat
            $table->text('return_notes')->nullable();
            $table->foreignId('recorded_by_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['status', 'due_date']);
        });

        Schema::create('inventory_maintenances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inventory_item_id')->constrained('inventory_items')->cascadeOnDelete();
            $table->date('maintenance_date');
            $table->string('maintenance_type', 40)->default('rutin'); // rutin, perbaikan, kalibrasi, penggantian_part
            $table->string('technician_name', 150)->nullable();
            $table->decimal('cost', 15, 2)->default(0);
            $table->string('condition_after', 30)->default('baik'); // baik, rusak_ringan, rusak_berat, dalam_perbaikan
            $table->text('description');
            $table->date('next_maintenance_date')->nullable();
            $table->foreignId('recorded_by_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('maintenance_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inventory_maintenances');
        Schema::dropIfExists('inventory_loans');
        Schema::dropIfExists('inventory_items');
    }
};

