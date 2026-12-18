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
        Schema::create('student_portfolios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->foreignId('subject_id')->nullable()->constrained('subjects')->nullOnDelete();
            $table->foreignId('iep_goal_id')->nullable()->constrained('iep_goals')->nullOnDelete();
            
            // Detail Portofolio & Aktivitas Mandiri
            $table->string('title');
            $table->enum('category', [
                'proyek_sains',
                'karya_seni',
                'literasi_menulis',
                'kegiatan_sosial',
                'teknologi_coding',
                'keterampilan_hidup',
                'olahraga_kesehatan',
            ])->default('proyek_sains');
            $table->date('activity_date');
            $table->text('description')->nullable(); // Uraian aktivitas / proses pengerjaan
            $table->text('reflection')->nullable(); // Refleksi mandiri siswa
            
            // Lampiran Berkas / Dokumentasi Karya
            $table->enum('media_type', ['gambar', 'video', 'dokumen', 'tautan_eksternal'])->default('gambar');
            $table->string('media_path')->nullable(); // File lokal di storage
            $table->string('media_url')->nullable(); // Tautan video / cloud
            $table->string('file_name')->nullable();
            $table->unsignedInteger('file_size')->nullable(); // Dalam KB
            
            // Validasi & Umpan Balik Guru Pembimbing
            $table->enum('status', ['draft', 'diserahkan', 'tervalidasi', 'perlu_revisi'])->default('diserahkan');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('teacher_feedback')->nullable(); // Apresiasi / evaluasi mentor
            $table->boolean('is_featured')->default(false); // Ditampilkan di showcase karya

            $table->timestamps();

            $table->index(['student_id', 'status']);
            $table->index(['category', 'activity_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_portfolios');
    }
};
