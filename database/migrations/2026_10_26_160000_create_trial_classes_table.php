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
        Schema::create('trial_classes', function (Blueprint $table) {
            $table->id();
            $table->string('registration_number', 50)->unique();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->string('student_name');
            $table->enum('gender', ['L', 'P'])->default('L');
            $table->date('birth_date')->nullable();
            $table->foreignId('target_grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
            $table->enum('learning_type', ['reguler', 'homeschooling'])->default('reguler');
            $table->string('parent_name');
            $table->string('parent_phone', 30);
            $table->string('parent_email')->nullable();
            $table->text('child_interests_notes')->nullable();
            
            // Penjadwalan & Guru Pendamping
            $table->foreignId('assigned_teacher_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->date('scheduled_date')->nullable();
            $table->time('scheduled_time_start')->nullable();
            $table->time('scheduled_time_end')->nullable();
            $table->enum('session_type', ['tatap_muka', 'online'])->default('tatap_muka');
            $table->foreignId('room_id')->nullable()->constrained('rooms')->nullOnDelete();
            $table->string('location_notes')->nullable();

            // Status & Hasil Observasi
            $table->enum('status', ['pendaftaran', 'terjadwal', 'selesai', 'tidak_hadir', 'dibatalkan'])->default('pendaftaran');
            $table->text('teacher_feedback_notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamps();

            $table->index(['status', 'scheduled_date']);
            $table->index('registration_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trial_classes');
    }
};
