<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('trial_classes', function (Blueprint $table) {
            $table->string('student_name', 150)->nullable()->change();
            $table->string('status', 30)->default('pendaftaran')->change();
            if (!Schema::hasColumn('trial_classes', 'parent_address')) {
                $table->text('parent_address')->nullable()->after('parent_email');
            }
        });
    }

    public function down(): void
    {
        Schema::table('trial_classes', function (Blueprint $table) {
            if (Schema::hasColumn('trial_classes', 'parent_address')) {
                $table->dropColumn('parent_address');
            }
        });
    }
};
