<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hs_curriculum_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('school_class_id')->nullable()->constrained('school_classes')->nullOnDelete();
            $table->foreignId('curriculum_id')->constrained('curriculums')->cascadeOnDelete();
            $table->foreignId('curriculum_category_id')->nullable()->constrained('curriculum_categories')->nullOnDelete();
            $table->foreignId('subject_category_id')->nullable()->constrained('subject_categories')->nullOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(
                ['academic_year_id', 'student_id', 'subject_id'],
                'hs_curr_assign_year_student_subject_unique'
            );
            $table->index(['student_id', 'academic_year_id'], 'hs_curr_assign_student_year_idx');
        });

        Schema::create('hs_curriculum_assignment_topics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hs_curriculum_assignment_id')
                ->constrained('hs_curriculum_assignments', indexName: 'hs_curr_assign_topics_assign_fk')
                ->cascadeOnDelete();
            $table->foreignId('subject_topic_id')
                ->constrained('subject_topics', indexName: 'hs_curr_assign_topics_topic_fk')
                ->cascadeOnDelete();
            $table->unsignedInteger('order')->default(0);
            $table->timestamps();

            $table->unique(
                ['hs_curriculum_assignment_id', 'subject_topic_id'],
                'hs_curr_assign_topic_unique'
            );
        });

        // Pastikan permission hs_curriculum.manage tersedia di live tanpa perlu db:seed ulang
        if (Schema::hasTable('permissions') && Schema::hasTable('roles')) {
            app(PermissionRegistrar::class)->forgetCachedPermissions();

            $permission = Permission::findOrCreate('hs_curriculum.manage', 'web');
            $targetRoles = ['Guru', 'Guru Wali Kelas', 'Kepala TU', 'Tata Kelola Non-Keuangan', 'Admin', 'Superadmin'];

            foreach ($targetRoles as $roleName) {
                $role = Role::where('name', $roleName)->where('guard_name', 'web')->first();
                if ($role && ! $role->hasPermissionTo($permission)) {
                    $role->givePermissionTo($permission);
                }
            }

            app(PermissionRegistrar::class)->forgetCachedPermissions();
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('hs_curriculum_assignment_topics');
        Schema::dropIfExists('hs_curriculum_assignments');
    }
};
