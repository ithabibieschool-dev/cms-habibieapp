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
        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100); // e.g. "Ruang Teori 10-A", "Laboratorium Komputer 1"
            $table->string('code', 50)->unique(); // e.g. "RK-10A", "LAB-KOM-1"
            $table->enum('type', [
                'kelas_teori',
                'laboratorium',
                'perpustakaan',
                'aula',
                'lapangan',
                'studio_praktik',
                'ruang_konseling',
                'lainnya',
            ])->default('kelas_teori');
            $table->string('building', 100)->nullable(); // e.g. "Gedung A (Utama) Lt. 1"
            $table->unsignedInteger('capacity')->default(36);
            $table->json('facilities')->nullable(); // e.g. ["AC", "Proyektor", "Sound System"]
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();

            $table->index(['type', 'is_active']);
        });

        Schema::table('teaching_schedules', function (Blueprint $table) {
            $table->foreignId('room_id')
                ->nullable()
                ->after('end_time')
                ->constrained('rooms')
                ->nullOnDelete();

            $table->index(['room_id', 'day_of_week']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('teaching_schedules', function (Blueprint $table) {
            $table->dropForeign(['room_id']);
            $table->dropIndex(['room_id', 'day_of_week']);
            $table->dropColumn('room_id');
        });

        Schema::dropIfExists('rooms');
    }
};
