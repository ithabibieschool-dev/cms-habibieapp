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
        Schema::create('schedule_weekly_topics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teaching_schedule_id')
                ->constrained('teaching_schedules')
                ->cascadeOnDelete();
            $table->date('week_start_date');
            $table->foreignId('subject_topic_id')
                ->nullable()
                ->constrained('subject_topics')
                ->nullOnDelete();
            $table->string('topic', 255);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();
            $table->timestamps();

            $table->unique(['teaching_schedule_id', 'week_start_date'], 'schedule_weekly_topics_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('schedule_weekly_topics');
    }
};
