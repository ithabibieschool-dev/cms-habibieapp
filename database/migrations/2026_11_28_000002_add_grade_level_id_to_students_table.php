<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            if (!Schema::hasColumn('students', 'grade_level_id')) {
                $table->foreignId('grade_level_id')
                    ->nullable()
                    ->after('current_class_id')
                    ->constrained('grade_levels')
                    ->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            if (Schema::hasColumn('students', 'grade_level_id')) {
                $table->dropConstrainedForeignId('grade_level_id');
            }
        });
    }
};
