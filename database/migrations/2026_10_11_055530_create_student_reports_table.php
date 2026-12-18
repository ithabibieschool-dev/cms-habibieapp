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
        Schema::create('student_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('school_class_id')->constrained('school_classes')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            
            $table->text('homeroom_notes')->nullable(); // Catatan wali kelas
            $table->text('character_notes')->nullable(); // Catatan sikap dan profil pelajar
            $table->text('extra_curricular_notes')->nullable(); // Catatan kegiatan ekstrakurikuler
            $table->enum('status', ['draft', 'published'])->default('draft');
            $table->date('issued_date')->nullable();
            
            $table->timestamps();

            $table->unique(['student_id', 'semester_id']);
            $table->index(['school_class_id', 'semester_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_reports');
    }
};
