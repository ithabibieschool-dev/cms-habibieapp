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
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('current_class_id')->nullable()->constrained('school_classes')->nullOnDelete();
            
            // Nomor Identitas
            $table->string('nisn', 20)->nullable()->unique();
            $table->string('nis', 20)->nullable()->unique();
            $table->string('nik', 20)->nullable();
            
            // Biodata Pribadi
            $table->string('name');
            $table->enum('gender', ['L', 'P']);
            $table->string('birth_place')->nullable();
            $table->date('birth_date')->nullable();
            $table->string('religion', 30)->nullable();
            $table->string('blood_type', 5)->nullable();
            $table->text('address')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('email', 100)->nullable();

            // Jalur Belajar & Status Kesiswaan
            $table->enum('learning_type', ['reguler', 'homeschooling'])->default('reguler');
            $table->enum('status', ['calon_siswa', 'aktif', 'lulus', 'mutasi', 'dropout'])->default('aktif');
            $table->date('admission_date')->nullable();
            $table->text('medical_history')->nullable(); // Riwayat kesehatan / alergi / kebutuhan khusus

            // Data Orang Tua & Wali
            $table->string('father_name')->nullable();
            $table->string('father_phone')->nullable();
            $table->string('mother_name')->nullable();
            $table->string('mother_phone')->nullable();
            $table->string('guardian_name')->nullable();
            $table->string('guardian_phone')->nullable();
            $table->string('emergency_contact_name')->nullable();
            $table->string('emergency_contact_phone')->nullable();

            $table->timestamps();

            $table->index(['status', 'learning_type']);
            $table->index('name');
        });

        // Hubungkan foreign key student_id di class_enrollments jika belum ada
        if (Schema::hasTable('class_enrollments') && Schema::hasColumn('class_enrollments', 'student_id')) {
            Schema::table('class_enrollments', function (Blueprint $table) {
                $table->foreign('student_id')->references('id')->on('students')->cascadeOnDelete();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('class_enrollments') && Schema::hasColumn('class_enrollments', 'student_id')) {
            Schema::table('class_enrollments', function (Blueprint $table) {
                $table->dropForeign(['student_id']);
            });
        }

        Schema::dropIfExists('students');
    }
};
