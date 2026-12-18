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
        Schema::table('grade_levels', function (Blueprint $table) {
            $table->foreignId('school_branch_id')->nullable()->after('id')->constrained('school_branches')->cascadeOnDelete();
            $table->dropUnique(['level_number']);
            $table->unique(['school_branch_id', 'level_number']);
        });

        // Backfill existing grade levels to pusat branch
        $pusatId = DB::table('school_branches')->where('type', 'pusat')->value('id')
            ?? DB::table('school_branches')->value('id');

        if ($pusatId) {
            DB::table('grade_levels')->whereNull('school_branch_id')->update(['school_branch_id' => $pusatId]);
        }

        Schema::create('subject_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_branch_id')->constrained('school_branches')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
            $table->string('code');
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['school_branch_id', 'code']);
        });

        Schema::table('subjects', function (Blueprint $table) {
            $table->foreignId('school_branch_id')->nullable()->after('id')->constrained('school_branches')->nullOnDelete();
            $table->foreignId('subject_category_id')->nullable()->after('curriculum_id')->constrained('subject_categories')->nullOnDelete();
        });

        // Backfill subjects with branch
        if ($pusatId) {
            DB::table('subjects')->whereNull('school_branch_id')->update(['school_branch_id' => $pusatId]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('subjects', function (Blueprint $table) {
            $table->dropConstrainedForeignId('subject_category_id');
            $table->dropConstrainedForeignId('school_branch_id');
        });

        Schema::dropIfExists('subject_categories');

        Schema::table('grade_levels', function (Blueprint $table) {
            $table->dropUnique(['school_branch_id', 'level_number']);
            $table->dropConstrainedForeignId('school_branch_id');
            $table->unique('level_number');
        });
    }
};

