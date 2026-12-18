<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exam_types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('code', 40)->unique();
            $table->string('scope_default', 20)->default('both'); // class, student, both
            $table->boolean('requires_financial_clearance')->default(false);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('exam_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('semester_id')->nullable()->constrained('semesters')->nullOnDelete();
            $table->foreignId('school_branch_id')->nullable()->constrained('school_branches')->nullOnDelete();
            $table->foreignId('exam_type_id')->constrained('exam_types')->cascadeOnDelete();
            $table->string('target_type', 20)->default('class'); // class | student
            $table->foreignId('school_class_id')->nullable()->constrained('school_classes')->nullOnDelete();
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('supervisor_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->foreignId('room_id')->nullable()->constrained('rooms')->nullOnDelete();
            $table->string('room', 100)->nullable();
            $table->foreignId('cbt_exam_id')->nullable()->constrained('cbt_exams')->nullOnDelete();
            $table->string('title', 200)->nullable();
            $table->date('exam_date');
            $table->string('start_time', 10);
            $table->string('end_time', 10);
            $table->string('delivery_mode', 30)->default('tatap_muka'); // tatap_muka, cbt, praktik, online
            $table->boolean('requires_financial_clearance')->default(false);
            $table->string('status', 30)->default('terjadwal'); // terjadwal, berlangsung, selesai, dibatalkan
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['academic_year_id', 'exam_date'], 'idx_exam_sched_ay_date');
            $table->index(['school_class_id', 'exam_date'], 'idx_exam_sched_class_date');
            $table->index(['student_id', 'exam_date'], 'idx_exam_sched_student_date');
        });

        Schema::create('exam_participants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exam_schedule_id')->constrained('exam_schedules')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('financial_status', 30)->default('lunas'); // lunas, belum_lunas, dispensasi
            $table->decimal('unpaid_amount', 15, 2)->default(0);
            $table->boolean('is_eligible')->default(true);
            $table->string('dispensation_reason', 255)->nullable();
            $table->date('dispensation_target_date')->nullable();
            $table->foreignId('dispensation_approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('dispensation_approved_at')->nullable();
            $table->string('attendance_status', 20)->default('belum'); // belum, hadir, izin, sakit, alpa
            $table->string('seat_number', 30)->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['exam_schedule_id', 'student_id'], 'exam_participants_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exam_participants');
        Schema::dropIfExists('exam_schedules');
        Schema::dropIfExists('exam_types');
    }
};
