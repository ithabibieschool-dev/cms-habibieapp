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
        Schema::create('counseling_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->foreignId('reporter_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('type', ['pelanggaran', 'prestasi', 'konseling'])->default('pelanggaran');
            $table->string('category', 100)->default('Kedisiplinan & Tata Tertib');
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->integer('points')->default(0);
            $table->text('action_taken')->nullable();
            $table->text('follow_up_notes')->nullable();
            $table->enum('status', ['terbuka', 'dalam_proses', 'selesai'])->default('selesai');
            $table->boolean('is_confidential')->default(false);
            $table->date('incident_date');
            $table->timestamps();

            $table->index(['student_id', 'type']);
            $table->index(['incident_date', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('counseling_records');
    }
};
