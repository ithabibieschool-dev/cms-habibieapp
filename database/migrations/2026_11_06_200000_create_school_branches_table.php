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
        Schema::create('school_branches', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 50)->unique();
            $table->string('type', 50)->default('cabang_sekolah')->index(); // pusat, cabang_sekolah, tempat_les, kampus_satelit
            $table->string('curriculum_mode', 50)->default('shared_from_center'); // shared_from_center, independent
            $table->text('address')->nullable();
            $table->string('phone', 50)->nullable();
            $table->string('email', 100)->nullable();
            $table->string('head_name', 150)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        // Auto-seed default pusat branch for backward compatibility
        $existingPusat = DB::table('school_branches')->where('type', 'pusat')->first();
        if (!$existingPusat) {
            $schoolName = null;
            $schoolAddress = null;
            $schoolPhone = null;
            $schoolEmail = null;

            if (Schema::hasTable('settings')) {
                $schoolName = DB::table('settings')->where('key', 'school_name')->value('value');
                $schoolAddress = DB::table('settings')->where('key', 'school_address')->value('value');
                $schoolPhone = DB::table('settings')->where('key', 'school_phone')->value('value');
                $schoolEmail = DB::table('settings')->where('key', 'school_email')->value('value');
            }

            DB::table('school_branches')->insert([
                'name' => $schoolName ?: 'Kampus Utama / Pusat',
                'code' => 'PST',
                'type' => 'pusat',
                'curriculum_mode' => 'shared_from_center',
                'address' => $schoolAddress ?: 'Pusat Operasional Sekolah',
                'phone' => $schoolPhone,
                'email' => $schoolEmail,
                'head_name' => 'Kepala Pusat / Yayasan',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        if (Schema::hasTable('rooms') && Schema::hasColumn('rooms', 'school_branch_id')) {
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
        Schema::dropIfExists('school_branches');
    }
};

