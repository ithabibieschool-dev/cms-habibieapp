<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grade_level_school_class', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_class_id')->constrained('school_classes')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['school_class_id', 'grade_level_id'], 'gl_sc_unique');
        });

        // Backfill existing school_classes.grade_level_id into pivot table
        $existing = DB::table('school_classes')
            ->whereNotNull('grade_level_id')
            ->get(['id', 'grade_level_id']);

        $now = now();
        foreach ($existing as $row) {
            DB::table('grade_level_school_class')->insertOrIgnore([
                'school_class_id' => $row->id,
                'grade_level_id' => $row->grade_level_id,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('grade_level_school_class');
    }
};
