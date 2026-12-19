<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('nipd', 30)->nullable()->after('nis');
            $table->string('kk_number', 20)->nullable()->after('nik');
            $table->unsignedSmallInteger('child_order')->nullable()->after('blood_type');
            $table->unsignedSmallInteger('siblings_count')->nullable()->after('child_order');
            $table->decimal('latitude', 10, 7)->nullable()->after('postal_code');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
            $table->decimal('distance_to_school_km', 6, 2)->nullable()->after('longitude');
            $table->string('previous_school', 150)->nullable()->after('admission_date');
            $table->decimal('weight_kg', 5, 2)->nullable()->after('medical_history');
            $table->decimal('height_cm', 5, 2)->nullable()->after('weight_kg');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn([
                'nipd',
                'kk_number',
                'child_order',
                'siblings_count',
                'latitude',
                'longitude',
                'distance_to_school_km',
                'previous_school',
                'weight_kg',
                'height_cm',
            ]);
        });
    }
};
