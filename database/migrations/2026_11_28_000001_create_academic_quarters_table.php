<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_quarters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->string('name', 20); // Q1, Q2, Q3, Q4
            $table->unsignedTinyInteger('quarter_number'); // 1, 2, 3, 4
            $table->boolean('is_active')->default(false)->index();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->timestamps();

            $table->unique(['academic_year_id', 'quarter_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('academic_quarters');
    }
};
