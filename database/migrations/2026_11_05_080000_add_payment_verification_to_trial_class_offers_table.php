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
        Schema::table('trial_class_offers', function (Blueprint $table) {
            // Ubah negotiation_status menjadi string agar fleksibel mendukung status baru di seluruh driver DB
            $table->string('negotiation_status', 50)->default('draft')->change();

            // Status verifikasi pembayaran calon siswa
            $table->string('payment_verification_status', 30)->default('belum_bayar')->after('negotiation_status');

            // Menyimpan daftar kunci/ID item pembayaran yang sudah diverifikasi lunas
            $table->json('verified_paid_items')->nullable()->after('payment_verification_status');

            // Tanggal verifikasi pembayaran terakhir
            $table->timestamp('payment_verified_at')->nullable()->after('verified_paid_items');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trial_class_offers', function (Blueprint $table) {
            $table->dropColumn([
                'payment_verification_status',
                'verified_paid_items',
                'payment_verified_at',
            ]);
        });
    }
};

