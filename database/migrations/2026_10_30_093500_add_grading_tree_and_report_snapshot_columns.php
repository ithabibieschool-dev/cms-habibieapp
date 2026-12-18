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
        Schema::table('assessments', function (Blueprint $table) {
            $table->foreignId('parent_id')
                ->nullable()
                ->after('teacher_id')
                ->constrained('assessments')
                ->cascadeOnDelete();
            $table->boolean('is_attendance_synced')->default(false)->after('description');
            $table->unsignedTinyInteger('drop_lowest_count')->default(0)->after('is_attendance_synced');

            $table->index(['parent_id']);
        });

        Schema::table('student_reports', function (Blueprint $table) {
            $table->boolean('is_locked')->default(false)->after('issued_date');
            $table->timestamp('locked_at')->nullable()->after('is_locked');
            $table->foreignId('locked_by')->nullable()->after('locked_at')->constrained('users')->nullOnDelete();
            $table->json('snapshot_data')->nullable()->after('locked_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('student_reports', function (Blueprint $table) {
            $table->dropConstrainedForeignId('locked_by');
            $table->dropColumn(['is_locked', 'locked_at', 'snapshot_data']);
        });

        Schema::table('assessments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('parent_id');
            $table->dropColumn(['is_attendance_synced', 'drop_lowest_count']);
        });
    }
};

