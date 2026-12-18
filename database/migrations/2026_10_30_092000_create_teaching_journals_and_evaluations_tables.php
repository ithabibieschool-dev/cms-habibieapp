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
        // 1. Tabel Jurnal Mengajar Terstruktur & Dokumentasi Kelas
        Schema::create('teaching_journals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('school_class_id')->constrained('school_classes')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignId('teaching_schedule_id')->nullable()->constrained('teaching_schedules')->nullOnDelete();

            $table->date('journal_date');
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->decimal('duration_hours', 5, 2)->default(1.00);

            $table->string('topic', 255);
            $table->text('module_achievement')->nullable();
            $table->text('class_obstacles')->nullable();
            $table->string('documentation_photo')->nullable();
            $table->text('class_narrative_raw')->nullable();
            $table->boolean('is_published_to_parents')->default(true);

            $table->timestamps();

            $table->index(['school_class_id', 'journal_date']);
            $table->index(['employee_id', 'journal_date']);
            $table->index(['subject_id', 'journal_date']);
        });

        // 2. Tabel Evaluasi Progres Harian Siswa Berbasis Suara & Quick Tags
        Schema::create('student_progress_evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teaching_journal_id')->constrained('teaching_journals')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();

            $table->enum('achievement_tag', ['paham_mandiri', 'perlu_bimbingan', 'sangat_aktif'])
                ->default('paham_mandiri');
            $table->text('raw_voice_transcript')->nullable();
            $table->text('formal_narrative')->nullable();
            $table->unsignedTinyInteger('comprehension_score')->default(85);

            $table->timestamps();

            $table->unique(['teaching_journal_id', 'student_id'], 'journal_student_eval_unique');
            $table->index(['student_id', 'achievement_tag']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_progress_evaluations');
        Schema::dropIfExists('teaching_journals');
    }
};

