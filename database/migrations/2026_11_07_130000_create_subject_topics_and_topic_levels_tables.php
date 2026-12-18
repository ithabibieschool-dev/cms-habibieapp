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
        Schema::create('subject_topics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
            $table->string('name');
            $table->string('code', 30);
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('order')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['subject_id', 'grade_level_id', 'code']);
        });

        Schema::create('topic_levels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_topic_id')->constrained('subject_topics')->cascadeOnDelete();
            $table->string('name');
            $table->string('code', 30);
            $table->unsignedSmallInteger('rank_order')->default(1);
            $table->text('teaching_scope');
            $table->text('mastery_indicators')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['subject_topic_id', 'code']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('topic_levels');
        Schema::dropIfExists('subject_topics');
    }
};

