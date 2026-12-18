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
        Schema::create('report_card_subject_grades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('school_class_id')->constrained('school_classes')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('teacher_id')->nullable()->constrained('employees')->nullOnDelete();

            $table->decimal('final_score', 5, 2)->nullable();
            $table->string('predicate', 5)->nullable();
            $table->text('competence_achieved')->nullable();
            $table->text('competence_improved')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('updated_by_homeroom')->default(false);

            $table->timestamps();

            $table->unique(['student_id', 'semester_id', 'subject_id'], 'rc_sub_grade_uniq');
            $table->index(['school_class_id', 'subject_id', 'semester_id'], 'rc_class_sub_sem_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('report_card_subject_grades');
    }
};

