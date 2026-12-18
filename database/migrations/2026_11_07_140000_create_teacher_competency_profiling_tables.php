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
        // 1. Tambah atribut kualitatif profil guru pada tabel employees
        Schema::table('employees', function (Blueprint $table) {
            if (! Schema::hasColumn('employees', 'specialization_notes')) {
                $table->text('specialization_notes')->nullable()->after('address');
            }
            if (! Schema::hasColumn('employees', 'teaching_styles')) {
                $table->json('teaching_styles')->nullable()->after('specialization_notes');
            }
            if (! Schema::hasColumn('employees', 'max_student_capacity')) {
                $table->unsignedInteger('max_student_capacity')->nullable()->after('teaching_styles');
            }
        });

        // 2. Tabel pivot tingkatan kelas yang sanggup diajar oleh guru
        if (! Schema::hasTable('employee_grade_levels')) {
            Schema::create('employee_grade_levels', function (Blueprint $table) {
                $table->id();
                $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
                $table->foreignId('grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
                $table->timestamps();

                $table->unique(['employee_id', 'grade_level_id'], 'emp_grade_lvl_uniq');
            });
        }

        // 3. Tabel pivot level materi ajar yang sanggup diajarkan oleh guru
        if (! Schema::hasTable('employee_topic_levels')) {
            Schema::create('employee_topic_levels', function (Blueprint $table) {
                $table->id();
                $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
                $table->foreignId('topic_level_id')->constrained('topic_levels')->cascadeOnDelete();
                $table->text('notes')->nullable();
                $table->timestamps();

                $table->unique(['employee_id', 'topic_level_id'], 'emp_topic_lvl_uniq');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('employee_topic_levels');
        Schema::dropIfExists('employee_grade_levels');

        Schema::table('employees', function (Blueprint $table) {
            $columnsToDrop = [];
            if (Schema::hasColumn('employees', 'specialization_notes')) {
                $columnsToDrop[] = 'specialization_notes';
            }
            if (Schema::hasColumn('employees', 'teaching_styles')) {
                $columnsToDrop[] = 'teaching_styles';
            }
            if (Schema::hasColumn('employees', 'max_student_capacity')) {
                $columnsToDrop[] = 'max_student_capacity';
            }

            if (! empty($columnsToDrop)) {
                $table->dropColumn($columnsToDrop);
            }
        });
    }
};

