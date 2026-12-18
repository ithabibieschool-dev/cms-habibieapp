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
        Schema::table('student_reports', function (Blueprint $table) {
            $table->string('format_type', 20)->default('nasional')->after('status');
            $table->string('paper_size', 10)->default('A4')->after('format_type');
            $table->json('school_custom_data')->nullable()->after('snapshot_data');
            $table->json('extracurricular_data')->nullable()->after('school_custom_data');
            $table->json('attendance_data')->nullable()->after('extracurricular_data');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('student_reports', function (Blueprint $table) {
            $table->dropColumn([
                'format_type',
                'paper_size',
                'school_custom_data',
                'extracurricular_data',
                'attendance_data',
            ]);
        });
    }
};

