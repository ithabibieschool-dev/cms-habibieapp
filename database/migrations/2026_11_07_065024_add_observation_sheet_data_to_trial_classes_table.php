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
        Schema::table('trial_classes', function (Blueprint $table) {
            $table->json('observation_sheet_data')->nullable()->after('teacher_feedback_notes');
            $table->string('observation_document_path')->nullable()->after('observation_sheet_data');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trial_classes', function (Blueprint $table) {
            $table->dropColumn(['observation_sheet_data', 'observation_document_path']);
        });
    }
};

