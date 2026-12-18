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
        Schema::create('subject_types', function (Blueprint $table) {
            $table->id();
            $table->string('code', 64)->unique();
            $table->string('name', 100);
            $table->string('description', 255)->nullable();
            $table->unsignedSmallInteger('order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        $now = now();
        DB::table('subject_types')->insert([
            [
                'code' => 'wajib',
                'name' => 'Wajib',
                'description' => 'Mata pelajaran wajib kurikulum inti.',
                'order' => 1,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'code' => 'pilihan',
                'name' => 'Pilihan',
                'description' => 'Mata pelajaran pilihan atau peminatan siswa.',
                'order' => 2,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'code' => 'muatan_lokal',
                'name' => 'Muatan Lokal',
                'description' => 'Mata pelajaran muatan lokal atau kekhasan daerah/lembaga.',
                'order' => 3,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'code' => 'mandiri_iep',
                'name' => 'Homeschooling / IEP Mandiri',
                'description' => 'Program belajar mandiri / Individualized Education Program.',
                'order' => 4,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subject_types');
    }
};
