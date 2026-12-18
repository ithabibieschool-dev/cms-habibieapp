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
        Schema::create('curriculums', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g. "Kurikulum Merdeka", "Kurikulum Mandiri Homeschooling"
            $table->string('code')->unique(); // e.g. "KM", "HS-IEP"
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('curriculum_id')->nullable()->constrained('curriculums')->nullOnDelete();
            $table->string('code')->unique(); // e.g. "MTK-01", "BIN-01"
            $table->string('name'); // e.g. "Matematika", "Bahasa Indonesia"
            $table->string('type')->default('wajib'); // wajib, pilihan, muatan_lokal, mandiri_iep
            $table->unsignedSmallInteger('order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('subject_grade_levels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
            $table->unsignedSmallInteger('hours_per_week')->default(2); // Jam pelajaran per minggu
            $table->timestamps();

            $table->unique(['subject_id', 'grade_level_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subject_grade_levels');
        Schema::dropIfExists('subjects');
        Schema::dropIfExists('curriculums');
    }
};
