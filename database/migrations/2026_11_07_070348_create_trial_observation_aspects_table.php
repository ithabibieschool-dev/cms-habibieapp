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
        Schema::create('trial_observation_aspects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_branch_id')->nullable()->constrained('school_branches')->nullOnDelete();
            $table->string('section', 100)->default('perilaku_perkembangan');
            $table->string('title');
            $table->string('code', 50)->nullable();
            $table->enum('type', ['option', 'dropdown', 'matrix_scale', 'option_and_matrix', 'heading', 'text'])->default('option_and_matrix');
            $table->json('options')->nullable();
            $table->boolean('has_environment_matrix')->default(true);
            $table->integer('default_score')->nullable()->default(4);
            $table->integer('order_index')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['section', 'order_index', 'is_active']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('trial_observation_aspects');
    }
};

