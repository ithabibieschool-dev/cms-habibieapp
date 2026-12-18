<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hs_class_curriculum_defaults', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained('academic_years', indexName: 'hs_cls_def_ay_fk')->cascadeOnDelete();
            $table->foreignId('school_class_id')->constrained('school_classes', indexName: 'hs_cls_def_cls_fk')->cascadeOnDelete();
            $table->foreignId('curriculum_id')->constrained('curriculums', indexName: 'hs_cls_def_curr_fk')->cascadeOnDelete();
            $table->foreignId('curriculum_category_id')->nullable()->constrained('curriculum_categories', indexName: 'hs_cls_def_cc_fk')->nullOnDelete();
            $table->foreignId('subject_category_id')->nullable()->constrained('subject_categories', indexName: 'hs_cls_def_sc_fk')->nullOnDelete();
            $table->foreignId('subject_id')->constrained('subjects', indexName: 'hs_cls_def_subj_fk')->cascadeOnDelete();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users', indexName: 'hs_cls_def_cby_fk')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users', indexName: 'hs_cls_def_uby_fk')->nullOnDelete();
            $table->timestamps();

            $table->unique(
                ['academic_year_id', 'school_class_id', 'subject_id'],
                'hs_cls_def_year_class_subj_uq'
            );
            $table->index(['school_class_id', 'academic_year_id'], 'hs_cls_def_class_year_idx');
        });

        Schema::create('hs_class_curriculum_default_topics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hs_class_curriculum_default_id')
                ->constrained('hs_class_curriculum_defaults', indexName: 'hs_cls_def_top_def_fk')
                ->cascadeOnDelete();
            $table->foreignId('subject_topic_id')
                ->constrained('subject_topics', indexName: 'hs_cls_def_top_topic_fk')
                ->cascadeOnDelete();
            $table->unsignedInteger('order')->default(0);
            $table->timestamps();

            $table->unique(
                ['hs_class_curriculum_default_id', 'subject_topic_id'],
                'hs_cls_def_top_uq'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hs_class_curriculum_default_topics');
        Schema::dropIfExists('hs_class_curriculum_defaults');
    }
};
