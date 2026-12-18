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
        Schema::table('school_classes', function (Blueprint $table) {
            $table->foreignId('school_branch_id')
                ->nullable()
                ->after('academic_year_id')
                ->constrained('school_branches')
                ->nullOnDelete();
        });

        Schema::table('students', function (Blueprint $table) {
            $table->foreignId('school_branch_id')
                ->nullable()
                ->after('current_class_id')
                ->constrained('school_branches')
                ->nullOnDelete();
        });

        // Backfill existing classes and students with default pusat branch
        $pusatId = DB::table('school_branches')->where('type', 'pusat')->value('id');
        if ($pusatId) {
            DB::table('school_classes')->whereNull('school_branch_id')->update(['school_branch_id' => $pusatId]);
            DB::table('students')->whereNull('school_branch_id')->update(['school_branch_id' => $pusatId]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('school_classes', function (Blueprint $table) {
            $table->dropForeign(['school_branch_id']);
            $table->dropColumn('school_branch_id');
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropForeign(['school_branch_id']);
            $table->dropColumn('school_branch_id');
        });
    }
};

