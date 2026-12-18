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
        Schema::table('report_card_subject_grades', function (Blueprint $table) {
            $table->decimal('teacher_score', 5, 2)->nullable()->after('final_score');
            $table->string('homeroom_change_reason')->nullable()->after('updated_by_homeroom');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('report_card_subject_grades', function (Blueprint $table) {
            $table->dropColumn(['teacher_score', 'homeroom_change_reason']);
        });
    }
};

