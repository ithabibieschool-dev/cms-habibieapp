<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('extracurriculars', function (Blueprint $table) {
            $table->date('start_date')->nullable()->after('end_time');
            $table->date('end_date')->nullable()->after('start_date');
        });

        Schema::table('extracurricular_members', function (Blueprint $table) {
            $table->date('start_date')->nullable()->after('joined_at');
            $table->date('end_date')->nullable()->after('start_date');
            $table->unsignedSmallInteger('duration_months')->nullable()->after('end_date');
        });
    }

    public function down(): void
    {
        Schema::table('extracurricular_members', function (Blueprint $table) {
            $table->dropColumn(['start_date', 'end_date', 'duration_months']);
        });

        Schema::table('extracurriculars', function (Blueprint $table) {
            $table->dropColumn(['start_date', 'end_date']);
        });
    }
};
