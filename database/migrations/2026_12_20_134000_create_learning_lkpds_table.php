<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('learning_lkpds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('subject_topic_id')->nullable()->constrained('subject_topics')->nullOnDelete();
            $table->foreignId('subject_topic_module_id')->nullable()->constrained('subject_topic_modules')->nullOnDelete();
            $table->foreignId('teaching_schedule_id')->nullable()->constrained('teaching_schedules')->nullOnDelete();
            $table->date('lesson_date')->nullable();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('file_path');
            $table->string('file_name');
            $table->string('file_mime', 120)->nullable();
            $table->unsignedBigInteger('file_size')->default(0);
            $table->unsignedInteger('print_count')->default(0);
            $table->timestamp('last_printed_at')->nullable();
            $table->timestamps();

            $table->index(['employee_id', 'subject_id']);
            $table->index(['teaching_schedule_id']);
            $table->index(['lesson_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('learning_lkpds');
    }
};
