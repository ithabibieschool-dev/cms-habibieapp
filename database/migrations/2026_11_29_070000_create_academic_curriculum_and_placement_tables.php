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
        if (!Schema::hasTable('curriculum_categories')) {
            Schema::create('curriculum_categories', function (Blueprint $table) {
                $table->id();
                $table->foreignId('curriculum_id')->nullable()->constrained('curriculums')->nullOnDelete();
                $table->string('code', 30);
                $table->string('name', 100);
                $table->text('description')->nullable();
                $table->unsignedSmallInteger('order')->default(1);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (Schema::hasTable('subject_categories') && !Schema::hasColumn('subject_categories', 'curriculum_category_id')) {
            Schema::table('subject_categories', function (Blueprint $table) {
                $table->foreignId('curriculum_category_id')
                    ->nullable()
                    ->after('grade_level_id')
                    ->constrained('curriculum_categories')
                    ->nullOnDelete();
            });
        }

        if (!Schema::hasTable('school_class_subjects')) {
            Schema::create('school_class_subjects', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_class_id')->constrained('school_classes')->cascadeOnDelete();
                $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
                $table->foreignId('grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
                $table->unsignedSmallInteger('hours_per_week')->default(2);
                $table->boolean('is_active')->default(true);
                $table->timestamps();

                $table->unique(['school_class_id', 'subject_id'], 'uq_school_class_subject');
            });
        }

        if (!Schema::hasTable('student_subject_enrollments')) {
            Schema::create('student_subject_enrollments', function (Blueprint $table) {
                $table->id();
                $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
                $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                $table->foreignId('replaced_subject_id')->nullable()->constrained('subjects')->nullOnDelete();
                $table->foreignId('subject_id')->nullable()->constrained('subjects')->cascadeOnDelete();
                $table->foreignId('target_school_class_id')->nullable()->constrained('school_classes')->nullOnDelete();
                $table->foreignId('target_grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
                $table->enum('enrollment_type', ['cross_class', 'exempt'])->default('cross_class');
                $table->string('notes', 255)->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();

                $table->index(['academic_year_id', 'student_id'], 'idx_sse_year_student');
                $table->index(['target_school_class_id', 'subject_id'], 'idx_sse_target_class_subj');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_subject_enrollments');
        Schema::dropIfExists('school_class_subjects');

        if (Schema::hasTable('subject_categories') && Schema::hasColumn('subject_categories', 'curriculum_category_id')) {
            Schema::table('subject_categories', function (Blueprint $table) {
                $table->dropConstrainedForeignId('curriculum_category_id');
            });
        }

        Schema::dropIfExists('curriculum_categories');
    }
};
