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
        Schema::create('individualized_education_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->foreignId('semester_id')->nullable()->constrained('semesters')->nullOnDelete();
            $table->foreignId('mentor_id')->nullable()->constrained('users')->nullOnDelete();
            
            // Profil Karakteristik & Gaya Belajar Siswa
            $table->enum('learning_style', ['visual', 'auditori', 'kinestetik', 'baca_tulis', 'campuran'])->default('campuran');
            $table->text('strengths')->nullable(); // Kekuatan, bakat, minat unggulan
            $table->text('challenges')->nullable(); // Tantangan, area pengembangan, kebutuhan khusus
            $table->text('accommodations')->nullable(); // Akomodasi lingkungan belajar & strategi khusus
            $table->string('curriculum_focus')->nullable(); // Pendekatan/fokus kurikulum personal
            
            // Status & Jadwal Review
            $table->enum('status', ['draft', 'aktif', 'ditinjau', 'selesai'])->default('draft');
            $table->date('review_date')->nullable(); // Tanggal review berkala dengan mentor/ortu
            $table->text('parent_notes')->nullable(); // Catatan masukan dari orang tua
            $table->timestamps();

            $table->index(['student_id', 'status']);
        });

        Schema::create('iep_goals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('iep_id')->constrained('individualized_education_plans')->cascadeOnDelete();
            $table->foreignId('subject_id')->nullable()->constrained('subjects')->nullOnDelete();
            $table->enum('category', ['akademik', 'keterampilan_hidup', 'karakter_sosial', 'minat_bakat'])->default('akademik');
            $table->string('title');
            $table->text('description')->nullable();
            $table->date('target_date')->nullable();
            $table->enum('status', ['belum_mulai', 'dalam_proses', 'tercapai', 'perlu_penyesuaian'])->default('belum_mulai');
            $table->text('evidence_notes')->nullable(); // Bukti pencapaian / catatan evaluasi
            $table->integer('order')->default(1);
            $table->timestamps();

            $table->index(['iep_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('iep_goals');
        Schema::dropIfExists('individualized_education_plans');
    }
};
