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
        // 1. Tabel Gelombang Pendaftaran PPDB
        Schema::create('admission_batches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->string('name');
            $table->string('batch_code', 50)->unique();
            $table->date('start_date');
            $table->date('end_date');
            $table->unsignedInteger('quota')->default(0); // 0 = tanpa batas
            $table->decimal('registration_fee', 12, 2)->default(0.00);
            $table->boolean('is_active')->default(true);
            $table->text('description')->nullable();
            $table->json('required_documents')->nullable(); // array dokumen yang disyaratkan
            $table->timestamps();

            $table->index(['is_active', 'start_date', 'end_date']);
        });

        // 2. Tabel Formulir & Berkas Pendaftaran Calon Siswa (PPDB)
        Schema::create('admission_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admission_batch_id')->constrained('admission_batches')->cascadeOnDelete();
            $table->string('registration_number', 100)->unique();
            $table->foreignId('target_grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
            $table->enum('learning_type', ['reguler', 'homeschooling'])->default('reguler');

            // Biodata Calon Siswa
            $table->string('name');
            $table->enum('gender', ['L', 'P']);
            $table->string('birth_place', 150)->nullable();
            $table->date('birth_date');
            $table->string('nisn', 30)->nullable();
            $table->string('nik', 30)->nullable();
            $table->string('religion', 50)->nullable();
            $table->string('blood_type', 5)->nullable();
            $table->text('address')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('email', 100)->nullable();
            $table->string('previous_school')->nullable();

            // Data Orang Tua / Wali
            $table->string('father_name')->nullable();
            $table->string('father_phone', 50)->nullable();
            $table->string('father_occupation', 100)->nullable();
            $table->string('mother_name')->nullable();
            $table->string('mother_phone', 50)->nullable();
            $table->string('mother_occupation', 100)->nullable();
            $table->string('guardian_name')->nullable();
            $table->string('guardian_phone', 50)->nullable();

            // Dokumen Pindaian Digital & Pertanyaan Khusus Sekolah (JSON)
            $table->json('documents')->nullable();
            $table->json('custom_fields')->nullable();

            // Alur Seleksi & Hasil Admisi
            $table->enum('status', ['submitted', 'under_review', 'assessed', 'accepted', 'rejected'])->default('submitted');
            $table->foreignId('reviewer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('review_notes')->nullable();
            $table->decimal('assessment_score', 5, 2)->nullable();
            $table->foreignId('converted_to_student_id')->nullable()->constrained('students')->nullOnDelete();

            $table->timestamps();

            $table->index(['admission_batch_id', 'status']);
            $table->index('registration_number');
            $table->index('name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admission_applications');
        Schema::dropIfExists('admission_batches');
    }
};
