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
        Schema::create('aspiration_boxes', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_number')->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('submitter_role')->default('masyarakat_umum'); // orang_tua, siswa, guru, alumni, masyarakat_umum
            $table->string('submitter_name')->nullable();
            $table->string('submitter_contact')->nullable();
            $table->boolean('is_anonymous')->default(true);
            $table->string('category')->default('lainnya'); // fasilitas, kurikulum, keuangan, layanan_staf, kebersihan_keamanan, lainnya
            $table->string('subject');
            $table->text('message');
            $table->string('attachment_path')->nullable();
            $table->enum('status', ['pending', 'in_review', 'resolved', 'rejected'])->default('pending');
            $table->text('admin_response')->nullable();
            $table->foreignId('responded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('responded_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'category']);
            $table->index('ticket_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('aspiration_boxes');
    }
};
