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
        if (!Schema::hasColumn('trial_classes', 'assigned_teacher_2_id')) {
            Schema::table('trial_classes', function (Blueprint $table) {
                $table->foreignId('assigned_teacher_2_id')
                    ->nullable()
                    ->after('assigned_teacher_id')
                    ->constrained('employees')
                    ->nullOnDelete();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trial_classes', function (Blueprint $table) {
            $table->dropForeign(['assigned_teacher_2_id']);
            $table->dropColumn('assigned_teacher_2_id');
        });
    }
};
