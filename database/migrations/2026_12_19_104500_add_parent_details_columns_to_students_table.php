<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('father_nik', 20)->nullable()->after('father_phone');
            $table->string('father_birth_year', 4)->nullable()->after('father_nik');
            $table->string('father_education', 50)->nullable()->after('father_birth_year');
            $table->string('father_occupation', 100)->nullable()->after('father_education');
            $table->string('father_income', 80)->nullable()->after('father_occupation');

            $table->string('mother_nik', 20)->nullable()->after('mother_phone');
            $table->string('mother_birth_year', 4)->nullable()->after('mother_nik');
            $table->string('mother_education', 50)->nullable()->after('mother_birth_year');
            $table->string('mother_occupation', 100)->nullable()->after('mother_education');
            $table->string('mother_income', 80)->nullable()->after('mother_occupation');

            $table->string('guardian_nik', 20)->nullable()->after('guardian_phone');
            $table->string('guardian_birth_year', 4)->nullable()->after('guardian_nik');
            $table->string('guardian_education', 50)->nullable()->after('guardian_birth_year');
            $table->string('guardian_occupation', 100)->nullable()->after('guardian_education');
            $table->string('guardian_income', 80)->nullable()->after('guardian_occupation');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn([
                'father_nik',
                'father_birth_year',
                'father_education',
                'father_occupation',
                'father_income',
                'mother_nik',
                'mother_birth_year',
                'mother_education',
                'mother_occupation',
                'mother_income',
                'guardian_nik',
                'guardian_birth_year',
                'guardian_education',
                'guardian_occupation',
                'guardian_income',
            ]);
        });
    }
};
