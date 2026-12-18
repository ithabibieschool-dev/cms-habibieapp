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
        if (!Schema::hasColumn('subjects', 'hours_per_week')) {
            Schema::table('subjects', function (Blueprint $table) {
                $table->unsignedSmallInteger('hours_per_week')->default(2)->after('type');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('subjects', 'hours_per_week')) {
            Schema::table('subjects', function (Blueprint $table) {
                $table->dropColumn('hours_per_week');
            });
        }
    }
};
