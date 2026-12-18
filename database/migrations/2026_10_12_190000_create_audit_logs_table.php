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
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            
            $table->string('action', 50); // LOGIN, LOGOUT, CREATE, UPDATE, DELETE, PAYMENT, BACKUP, EXPORT
            $table->string('module', 50); // Autentikasi, Kesiswaan, Keuangan, Akademik, LMS, Sistem
            $table->text('description'); // Penjelasan aktivitas yang mudah dibaca
            
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->json('properties')->nullable(); // Data payload atau perbedaan sebelum/sesudah

            $table->timestamps();

            $table->index(['module', 'created_at']);
            $table->index(['action', 'created_at']);
            $table->index(['user_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
