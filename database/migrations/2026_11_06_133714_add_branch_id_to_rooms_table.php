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
        if (!Schema::hasColumn('rooms', 'school_branch_id')) {
            Schema::table('rooms', function (Blueprint $table) {
                if (Schema::hasTable('school_branches')) {
                    $table->foreignId('school_branch_id')
                        ->nullable()
                        ->after('id')
                        ->constrained('school_branches')
                        ->cascadeOnDelete();
                } else {
                    $table->unsignedBigInteger('school_branch_id')
                        ->nullable()
                        ->after('id')
                        ->index();
                }
            });
        }

        // Backfill data ruangan yang sudah ada ke Cabang Pusat (PST)
        if (Schema::hasTable('school_branches')) {
            $pusatId = DB::table('school_branches')->where('type', 'pusat')->value('id');
            if ($pusatId) {
                DB::table('rooms')->whereNull('school_branch_id')->update([
                    'school_branch_id' => $pusatId,
                ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('rooms', 'school_branch_id')) {
            Schema::table('rooms', function (Blueprint $table) {
                try {
                    $table->dropForeign(['school_branch_id']);
                } catch (\Throwable $e) {
                    // Foreign key may not exist if created before school_branches
                }
                $table->dropColumn('school_branch_id');
            });
        }
    }
};
