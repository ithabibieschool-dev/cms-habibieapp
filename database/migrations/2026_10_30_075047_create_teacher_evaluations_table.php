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
        Schema::create('teacher_evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->foreignId('semester_id')->nullable()->constrained('semesters')->nullOnDelete();
            $table->enum('evaluator_type', ['student', 'parent'])->default('student');
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->foreignId('parent_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedTinyInteger('teaching_clarity_rating'); // 1 - 5
            $table->unsignedTinyInteger('pedagogical_empathy_rating'); // 1 - 5
            $table->unsignedTinyInteger('responsiveness_rating'); // 1 - 5
            $table->unsignedTinyInteger('classroom_management_rating'); // 1 - 5
            $table->decimal('average_score', 4, 2); // 1.00 - 5.00
            $table->text('feedback_text')->nullable();
            $table->boolean('is_anonymous')->default(true);
            $table->timestamps();

            $table->index(['employee_id', 'semester_id']);
            $table->index(['evaluator_type', 'semester_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('teacher_evaluations');
    }
};
