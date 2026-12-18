<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasColumn('learning_materials', 'school_branch_id')) {
            Schema::table('learning_materials', function (Blueprint $table) {
                $table->foreignId('school_branch_id')->nullable()->after('id')->constrained('school_branches')->nullOnDelete();
            });
        }

        $pusatId = DB::table('school_branches')->where('type', 'pusat')->value('id')
            ?? DB::table('school_branches')->value('id');

        if ($pusatId) {
            DB::table('learning_materials')->whereNull('school_branch_id')->update(['school_branch_id' => $pusatId]);
        }

        if (! Schema::hasTable('material_difficulty_levels')) {
            Schema::create('material_difficulty_levels', function (Blueprint $table) {
                $table->id();
                $table->foreignId('school_branch_id')->constrained('school_branches')->cascadeOnDelete();
                $table->string('name');
                $table->string('code');
                $table->unsignedSmallInteger('rank_order')->default(1);
                $table->string('color_badge', 30)->default('blue');
                $table->text('description')->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();

                $table->unique(['school_branch_id', 'code']);
            });
        }

        if (! Schema::hasTable('learning_material_items')) {
            Schema::create('learning_material_items', function (Blueprint $table) {
                $table->id();
                $table->foreignId('learning_material_id')->constrained('learning_materials')->cascadeOnDelete();
                $table->foreignId('material_difficulty_level_id')->constrained('material_difficulty_levels')->cascadeOnDelete();
                $table->string('title');
                $table->text('description')->nullable();
                $table->string('type', 30)->default('dokumen');
                $table->string('file_path')->nullable();
                $table->string('file_name')->nullable();
                $table->string('file_type', 50)->nullable();
                $table->unsignedBigInteger('file_size')->nullable();
                $table->string('external_url', 500)->nullable();
                $table->longText('content')->nullable();
                $table->integer('order')->default(0);
                $table->boolean('requires_previous_level')->default(false);
                $table->boolean('is_published')->default(true);
                $table->timestamps();

                $table->index(['learning_material_id', 'material_difficulty_level_id'], 'lmi_mat_diff_idx');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('learning_material_items');
        Schema::dropIfExists('material_difficulty_levels');
        Schema::table('learning_materials', function (Blueprint $table) {
            $table->dropConstrainedForeignId('school_branch_id');
        });
    }
};

