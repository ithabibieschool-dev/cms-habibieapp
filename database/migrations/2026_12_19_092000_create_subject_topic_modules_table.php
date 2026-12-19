<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subject_topic_modules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_topic_id')
                ->constrained('subject_topics', indexName: 'subj_topic_mod_topic_fk')
                ->cascadeOnDelete();
            $table->string('name');
            $table->string('code', 50)->nullable();
            $table->text('description')->nullable();
            $table->unsignedInteger('order')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['subject_topic_id', 'order'], 'subj_topic_mod_topic_order_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subject_topic_modules');
    }
};
