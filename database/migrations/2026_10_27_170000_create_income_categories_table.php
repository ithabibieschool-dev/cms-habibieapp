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
        // 1. Tabel Kategori / Pos Pemasukan (Pendapatan Sekolah)
        Schema::create('income_categories', function (Blueprint $table) {
            $table->id();
            $table->string('code', 30)->unique(); // contoh: INC-SPP, INC-BOS, INC-HIBAH
            $table->string('name', 100); // contoh: "Penerimaan SPP & Biaya Pendidikan", "Dana BOS"
            $table->enum('type', [
                'spp_siswa',    // Pembayaran SPP / uang masuk / kegiatan siswa
                'bos',          // Bantuan Operasional Sekolah (BOS Reguler/Kinerja)
                'hibah_donasi', // Hibah, donasi orang tua, dana yayasan
                'unit_usaha',   // Koperasi sekolah, kantin, merchandise
                'ppdb',         // Pendaftaran calon siswa baru / formulir
                'lain_lain'     // Pendapatan lain-lain
            ])->default('spp_siswa');

            // Rekening Penampung Default untuk pos pemasukan ini
            $table->foreignId('default_cash_account_id')
                ->nullable()
                ->constrained('cash_accounts')
                ->nullOnDelete();

            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'type']);
        });

        // 2. Tambahkan foreign key income_category_id ke cash_transactions
        Schema::table('cash_transactions', function (Blueprint $table) {
            $table->foreignId('income_category_id')
                ->nullable()
                ->after('expense_category_id')
                ->constrained('income_categories')
                ->nullOnDelete();

            $table->index(['income_category_id', 'transaction_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cash_transactions', function (Blueprint $table) {
            $table->dropForeign(['income_category_id']);
            $table->dropIndex(['income_category_id', 'transaction_date']);
            $table->dropColumn('income_category_id');
        });

        Schema::dropIfExists('income_categories');
    }
};
