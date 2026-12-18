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
        Schema::create('cbt_exams', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('school_class_id')->nullable()->constrained('school_classes')->nullOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->foreignId('teacher_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->foreignId('assessment_id')->nullable()->constrained('assessments')->nullOnDelete();
            $table->unsignedInteger('duration_minutes')->default(60);
            $table->dateTime('start_time')->nullable();
            $table->dateTime('end_time')->nullable();
            $table->boolean('randomize_questions')->default(true);
            $table->boolean('randomize_options')->default(true);
            $table->unsignedInteger('max_tab_switches')->default(3);
            $table->boolean('require_fullscreen')->default(true);
            $table->decimal('passing_score', 5, 2)->default(75.00);
            $table->string('status', 20)->default('draft'); // draft, published, closed
            $table->string('token', 20)->index('idx_cbt_exam_token');
            $table->text('description')->nullable();
            $table->timestamps();

            $table->index(['semester_id', 'school_class_id', 'status'], 'idx_cbt_sem_class_status');
            $table->index('subject_id', 'idx_cbt_subject');
        });

        Schema::create('cbt_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cbt_exam_id')->constrained('cbt_exams')->cascadeOnDelete();
            $table->string('question_type', 30)->default('multiple_choice'); // multiple_choice, multiple_answer, matching, essay
            $table->text('question_text');
            $table->json('options')->nullable();
            $table->json('correct_answer')->nullable();
            $table->decimal('points', 8, 2)->default(10.00);
            $table->text('explanation')->nullable();
            $table->unsignedInteger('order')->default(1);
            $table->timestamps();

            $table->index(['cbt_exam_id', 'order'], 'idx_cbt_q_exam_order');
        });

        Schema::create('cbt_exam_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cbt_exam_id')->constrained('cbt_exams')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->dateTime('started_at');
            $table->dateTime('expires_at');
            $table->dateTime('submitted_at')->nullable();
            $table->json('question_order')->nullable();
            $table->unsignedInteger('tab_switch_count')->default(0);
            $table->json('violation_logs')->nullable();
            $table->decimal('objective_score', 8, 2)->default(0.00);
            $table->decimal('essay_score', 8, 2)->default(0.00);
            $table->decimal('final_score', 8, 2)->default(0.00);
            $table->string('status', 20)->default('ongoing'); // ongoing, submitted, graded, disqualified
            $table->timestamps();

            $table->unique(['cbt_exam_id', 'student_id'], 'unq_cbt_attempt_exam_student');
            $table->index(['cbt_exam_id', 'status'], 'idx_cbt_attempt_status');
        });

        Schema::create('cbt_exam_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cbt_exam_attempt_id')->constrained('cbt_exam_attempts')->cascadeOnDelete();
            $table->foreignId('cbt_question_id')->constrained('cbt_questions')->cascadeOnDelete();
            $table->json('answer_value')->nullable();
            $table->boolean('is_correct')->nullable();
            $table->decimal('points_earned', 8, 2)->default(0.00);
            $table->text('teacher_feedback')->nullable();
            $table->timestamps();

            $table->unique(['cbt_exam_attempt_id', 'cbt_question_id'], 'unq_cbt_ans_attempt_q');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cbt_exam_answers');
        Schema::dropIfExists('cbt_exam_attempts');
        Schema::dropIfExists('cbt_questions');
        Schema::dropIfExists('cbt_exams');
    }
};

