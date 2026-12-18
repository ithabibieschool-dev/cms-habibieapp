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
        Schema::create('mentoring_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('mentor_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            
            // Detail Sesi Mentoring
            $table->string('title'); // Topik / Agenda Konsultasi
            $table->date('session_date');
            $table->time('start_time');
            $table->time('end_time');
            $table->enum('session_type', ['daring', 'luring'])->default('daring');
            $table->string('meeting_link')->nullable(); // URL Google Meet / Zoom jika daring
            $table->string('location')->nullable(); // Ruang pertemuan jika luring
            
            // Status & Catatan Notula
            $table->enum('status', ['dijadwalkan', 'berlangsung', 'selesai', 'dibatalkan'])->default('dijadwalkan');
            $table->text('student_notes')->nullable(); // Pertanyaan / persiapan dari siswa / orang tua
            $table->text('mentor_notes')->nullable(); // Notula & hasil evaluasi dari guru pembimbing
            $table->text('action_items')->nullable(); // Rencana tindak lanjut / tugas mandiri berikutnya
            
            $table->timestamps();

            $table->index(['mentor_id', 'session_date']);
            $table->index(['student_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('mentoring_sessions');
    }
};
