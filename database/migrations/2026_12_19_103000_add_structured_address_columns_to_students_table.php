<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('province_code', 20)->nullable()->after('address');
            $table->string('province_name', 120)->nullable()->after('province_code');
            $table->string('regency_code', 20)->nullable()->after('province_name');
            $table->string('regency_name', 120)->nullable()->after('regency_code');
            $table->string('district_code', 20)->nullable()->after('regency_name');
            $table->string('district_name', 120)->nullable()->after('district_code');
            $table->string('village_code', 20)->nullable()->after('district_name');
            $table->string('village_name', 120)->nullable()->after('village_code');
            $table->string('hamlet', 120)->nullable()->after('village_name');
            $table->string('postal_code', 10)->nullable()->after('hamlet');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn([
                'province_code',
                'province_name',
                'regency_code',
                'regency_name',
                'district_code',
                'district_name',
                'village_code',
                'village_name',
                'hamlet',
                'postal_code',
            ]);
        });
    }
};
