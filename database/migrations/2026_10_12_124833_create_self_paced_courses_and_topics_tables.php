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
        Schema::create('learning_courses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->enum('target_audience', ['semua', 'homeschooling', 'reguler'])->default('semua');
            $table->boolean('is_published')->default(true);
            $table->timestamps();

            $table->index(['subject_id', 'target_audience']);
        });

        Schema::create('course_topics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained('learning_courses')->cascadeOnDelete();
            $table->foreignId('prerequisite_topic_id')->nullable()->constrained('course_topics')->nullOnDelete();
            $table->string('title', 255);
            $table->text('summary')->nullable();
            $table->longText('content')->nullable();
            $table->string('video_url', 500)->nullable();
            $table->unsignedInteger('estimated_minutes')->default(45);
            $table->unsignedInteger('order')->default(1);
            $table->timestamps();

            $table->index(['course_id', 'order']);
        });

        Schema::create('student_topic_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('course_topic_id')->constrained('course_topics')->cascadeOnDelete();
            $table->enum('status', ['in_progress', 'completed'])->default('in_progress');
            $table->dateTime('completed_at')->nullable();
            $table->text('reflection_notes')->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'course_topic_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_topic_progress');
        Schema::dropIfExists('course_topics');
        Schema::dropIfExists('learning_courses');
    }
};
