<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('personal_access_tokens')) {
            Schema::create('personal_access_tokens', function (Blueprint $table) {
                $table->id();
                $table->morphs('tokenable');
                $table->text('name');
                $table->string('token', 64)->unique();
                $table->text('abilities')->nullable();
                $table->timestamp('last_used_at')->nullable();
                $table->timestamp('expires_at')->nullable()->index();
                $table->timestamps();
            });
        }

        Schema::create('biometric_attendance_logs', function (Blueprint $table) {
            $table->id();
            $table->string('device_id', 80);
            $table->string('scan_type', 20)->default('rfid');
            $table->string('identifier', 100);
            $table->string('person_type', 20)->nullable();
            $table->unsignedBigInteger('person_id')->nullable();
            $table->timestamp('scanned_at');
            $table->string('status', 30)->default('matched');
            $table->json('raw_payload')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('biometric_attendance_logs');
        Schema::dropIfExists('personal_access_tokens');
    }
};
