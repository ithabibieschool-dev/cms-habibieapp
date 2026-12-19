<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hs_action_modules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hs_curriculum_assignment_id')
                ->constrained('hs_curriculum_assignments', indexName: 'hs_act_mod_assign_fk')
                ->cascadeOnDelete();
            $table->foreignId('subject_topic_id')
                ->constrained('subject_topics', indexName: 'hs_act_mod_topic_fk')
                ->cascadeOnDelete();
            $table->foreignId('subject_topic_module_id')
                ->constrained('subject_topic_modules', indexName: 'hs_act_mod_module_fk')
                ->cascadeOnDelete();
            $table->string('status', 30)->default('planned');
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users', indexName: 'hs_act_mod_cby_fk')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users', indexName: 'hs_act_mod_uby_fk')->nullOnDelete();
            $table->timestamps();

            $table->unique(
                ['hs_curriculum_assignment_id', 'subject_topic_id', 'subject_topic_module_id'],
                'hs_act_mod_assign_topic_mod_uq'
            );
            $table->index(['hs_curriculum_assignment_id'], 'hs_act_mod_assign_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hs_action_modules');
    }
};
