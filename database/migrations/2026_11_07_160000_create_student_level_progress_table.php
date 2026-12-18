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
        if (! Schema::hasTable('student_level_progress')) {
            Schema::create('student_level_progress', function (Blueprint $table) {
                $table->id();
                $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
                $table->foreignId('grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
                $table->foreignId('subject_topic_id')->constrained('subject_topics')->cascadeOnDelete();
                $table->foreignId('topic_level_id')->constrained('topic_levels')->cascadeOnDelete();
                $table->foreignId('employee_id')->nullable()->constrained('employees')->nullOnDelete();
                $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
                $table->enum('status', ['belum_mulai', 'sedang_belajar', 'tuntas', 'remedial'])->default('sedang_belajar');
                $table->decimal('mastery_score', 5, 2)->nullable();
                $table->date('started_at')->nullable();
                $table->date('completed_at')->nullable();
                $table->text('teacher_notes')->nullable();
                $table->timestamps();

                $table->unique(['student_id', 'topic_level_id'], 'stu_topic_lvl_uniq');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_level_progress');
    }
};

