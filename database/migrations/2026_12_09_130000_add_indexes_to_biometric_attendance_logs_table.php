<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('biometric_attendance_logs')) {
            Schema::table('biometric_attendance_logs', function (Blueprint $table) {
                $table->index(['person_type', 'person_id'], 'biometric_logs_person_idx');
                $table->index('scanned_at', 'biometric_logs_scanned_at_idx');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('biometric_attendance_logs')) {
            Schema::table('biometric_attendance_logs', function (Blueprint $table) {
                $table->dropIndex('biometric_logs_person_idx');
                $table->dropIndex('biometric_logs_scanned_at_idx');
            });
        }
    }
};
