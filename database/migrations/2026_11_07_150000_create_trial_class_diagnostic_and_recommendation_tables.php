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
        // 1. Tabel Asesmen & Observasi Diagnostik Trial Class
        if (! Schema::hasTable('trial_class_diagnostics')) {
            Schema::create('trial_class_diagnostics', function (Blueprint $table) {
                $table->id();
                $table->foreignId('trial_class_id')->constrained('trial_classes')->cascadeOnDelete();
                $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
                $table->foreignId('current_grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
                $table->foreignId('recommended_grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
                $table->foreignId('subject_topic_id')->constrained('subject_topics')->cascadeOnDelete();
                $table->foreignId('current_topic_level_id')->constrained('topic_levels')->cascadeOnDelete();
                $table->foreignId('recommended_topic_level_id')->constrained('topic_levels')->cascadeOnDelete();
                $table->decimal('diagnostic_score', 5, 2)->nullable();
                $table->text('observer_notes')->nullable();
                $table->timestamps();
            });
        }

        // 2. Tabel Rekomendasi Multi-Guru untuk Trial Class
        if (! Schema::hasTable('trial_class_teacher_recommendations')) {
            Schema::create('trial_class_teacher_recommendations', function (Blueprint $table) {
                $table->id();
                $table->foreignId('trial_class_id')->constrained('trial_classes')->cascadeOnDelete();
                $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
                $table->foreignId('subject_id')->nullable()->constrained('subjects')->nullOnDelete();
                $table->unsignedSmallInteger('match_score')->default(0);
                $table->json('match_reasons')->nullable();
                $table->boolean('is_selected')->default(false);
                $table->text('notes')->nullable();
                $table->timestamps();

                $table->unique(['trial_class_id', 'employee_id', 'subject_id'], 'tc_rec_emp_subj_uniq');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trial_class_teacher_recommendations');
        Schema::dropIfExists('trial_class_diagnostics');
    }
};

