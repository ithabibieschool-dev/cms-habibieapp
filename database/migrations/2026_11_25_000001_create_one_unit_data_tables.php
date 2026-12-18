<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hs_learning_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->foreignId('semester_id')->nullable()->constrained('semesters')->nullOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->text('target_competencies');
            $table->string('learning_method', 40)->default('hybrid');
            $table->string('singapore_math_cpa_stage', 20)->nullable();
            $table->string('wakasek_status', 20)->default('draft');
            $table->foreignId('wakasek_reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('wakasek_notes')->nullable();
            $table->timestamp('wakasek_reviewed_at')->nullable();
            $table->boolean('parent_agreed')->default(false);
            $table->foreignId('parent_agreed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('parent_agreement_notes')->nullable();
            $table->timestamp('parent_agreed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('hs_evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('hs_learning_plan_id')->nullable()->constrained('hs_learning_plans')->nullOnDelete();
            $table->foreignId('evaluated_by')->constrained('users')->cascadeOnDelete();
            $table->date('evaluation_date');
            $table->string('subject_area');
            $table->string('cpa_stage', 20)->nullable();
            $table->unsignedTinyInteger('mastery_score')->nullable();
            $table->text('teacher_notes');
            $table->text('support_recommendation')->nullable();
            $table->text('parent_feedback')->nullable();
            $table->unsignedTinyInteger('parent_rating')->nullable();
            $table->foreignId('parent_feedback_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('parent_feedback_at')->nullable();
            $table->timestamps();
        });

        Schema::create('student_future_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('career_goal');
            $table->text('interests_talents')->nullable();
            $table->text('skill_targets')->nullable();
            $table->text('short_term_action')->nullable();
            $table->text('self_reflection')->nullable();
            $table->string('status', 20)->default('active');
            $table->timestamps();
        });

        Schema::create('student_projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('mentor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title');
            $table->string('project_type', 20)->default('personal');
            $table->string('category', 60)->nullable();
            $table->text('description')->nullable();
            $table->string('stage', 20)->default('ideation');
            $table->unsignedTinyInteger('progress_percent')->default(0);
            $table->string('deliverable_url')->nullable();
            $table->text('mentor_feedback')->nullable();
            $table->date('due_date')->nullable();
            $table->timestamps();
        });

        Schema::create('student_support_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('support_teacher_id')->constrained('users')->cascadeOnDelete();
            $table->date('observed_at');
            $table->string('focus_area', 100);
            $table->text('observation_notes');
            $table->text('follow_up_plan')->nullable();
            $table->unsignedTinyInteger('mood_score')->default(4);
            $table->boolean('shared_with_parent')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_support_logs');
        Schema::dropIfExists('student_projects');
        Schema::dropIfExists('student_future_plans');
        Schema::dropIfExists('hs_evaluations');
        Schema::dropIfExists('hs_learning_plans');
    }
};
