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
        Schema::create('extracurriculars', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('category', 50)->default('olahraga'); // olahraga, seni_budaya, sains_teknologi, keagamaan, kewirausahaan
            $table->foreignId('instructor_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->foreignId('room_id')->nullable()->constrained('rooms')->nullOnDelete();
            $table->string('day_of_week', 20)->nullable();
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->unsignedInteger('quota')->default(30);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['category', 'is_active'], 'idx_ekskul_cat_active');
            $table->index('instructor_id', 'idx_ekskul_instructor');
        });

        Schema::create('extracurricular_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('extracurricular_id')->constrained('extracurriculars')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->string('predicate', 5)->nullable(); // A, B, C, D
            $table->text('achievement_notes')->nullable();
            $table->date('joined_at')->nullable();
            $table->string('status', 20)->default('aktif'); // aktif, nonaktif
            $table->timestamps();

            $table->unique(['extracurricular_id', 'student_id', 'semester_id'], 'unq_ekskul_member_semester');
            $table->index(['student_id', 'semester_id'], 'idx_ekskul_member_student_sem');
        });

        Schema::create('extracurricular_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('extracurricular_id')->constrained('extracurriculars')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->date('date');
            $table->string('status', 20)->default('hadir'); // hadir, izin, sakit, alpa
            $table->string('topic')->nullable();
            $table->string('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['extracurricular_id', 'student_id', 'date'], 'unq_ekskul_att_date');
            $table->index(['extracurricular_id', 'semester_id', 'date'], 'idx_ekskul_att_sem_date');
            $table->index(['student_id', 'semester_id'], 'idx_ekskul_att_student_sem');
        });

        Schema::create('library_books', function (Blueprint $table) {
            $table->id();
            $table->string('isbn', 50)->nullable()->index('idx_lib_isbn');
            $table->string('code', 50)->unique('unq_lib_book_code');
            $table->string('title');
            $table->string('author')->nullable();
            $table->string('publisher')->nullable();
            $table->unsignedSmallInteger('publish_year')->nullable();
            $table->string('category', 50)->default('buku_paket'); // buku_paket, fiksi, sains, referensi, ebook_digital
            $table->string('book_type', 20)->default('fisik'); // fisik, ebook, hybrid
            $table->unsignedInteger('total_copies')->default(1);
            $table->unsignedInteger('available_copies')->default(1);
            $table->string('shelf_location', 100)->nullable();
            $table->string('ebook_path')->nullable();
            $table->string('cover_url')->nullable();
            $table->decimal('late_fee_per_day', 12, 2)->default(1000);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['category', 'book_type', 'is_active'], 'idx_lib_cat_type_active');
        });

        Schema::create('library_loans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('library_book_id')->constrained('library_books')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('loan_code', 50)->unique('unq_lib_loan_code');
            $table->date('borrowed_at');
            $table->date('due_date');
            $table->date('returned_at')->nullable();
            $table->string('status', 20)->default('dipinjam'); // dipinjam, dikembalikan, terlambat, hilang
            $table->unsignedInteger('days_late')->default(0);
            $table->decimal('fine_amount', 12, 2)->default(0);
            $table->boolean('fine_paid')->default(false);
            $table->text('notes')->nullable();
            $table->foreignId('issued_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('received_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['status', 'due_date'], 'idx_lib_loan_status_due');
            $table->index(['student_id', 'status'], 'idx_lib_loan_student_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('library_loans');
        Schema::dropIfExists('library_books');
        Schema::dropIfExists('extracurricular_attendances');
        Schema::dropIfExists('extracurricular_members');
        Schema::dropIfExists('extracurriculars');
    }
};

