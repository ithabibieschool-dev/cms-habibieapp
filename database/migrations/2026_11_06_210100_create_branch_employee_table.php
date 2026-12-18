<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('branch_employee', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_branch_id')->constrained('school_branches')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->boolean('is_primary')->default(false);
            $table->string('role_in_branch', 100)->nullable();
            $table->timestamps();

            $table->unique(['school_branch_id', 'employee_id']);
        });

        // Backfill existing employees with pusat as primary branch
        $pusatId = DB::table('school_branches')->where('type', 'pusat')->value('id');
        if ($pusatId && Schema::hasTable('employees')) {
            $employeeIds = DB::table('employees')->pluck('id');
            $now = now();
            $data = $employeeIds->map(fn ($empId) => [
                'school_branch_id' => $pusatId,
                'employee_id' => $empId,
                'is_primary' => true,
                'role_in_branch' => 'Staf / Guru',
                'created_at' => $now,
                'updated_at' => $now,
            ])->all();

            if (!empty($data)) {
                DB::table('branch_employee')->insert($data);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('branch_employee');
    }
};

