<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('subject_topics', function (Blueprint $table) {
            $table->dropForeign(['grade_level_id']);
            $table->unsignedBigInteger('grade_level_id')->nullable()->change();
            $table->foreign('grade_level_id')->references('id')->on('grade_levels')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('subject_topics', function (Blueprint $table) {
            $table->dropForeign(['grade_level_id']);
            $table->unsignedBigInteger('grade_level_id')->nullable(false)->change();
            $table->foreign('grade_level_id')->references('id')->on('grade_levels')->cascadeOnDelete();
        });
    }
};
