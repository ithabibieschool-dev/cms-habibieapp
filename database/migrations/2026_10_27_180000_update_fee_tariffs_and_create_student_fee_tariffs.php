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
        // 1. Modifikasi tabel fee_tariffs: jadikan amount nullable (acuan nominal) dan tambahkan cash_account_id & income_category_id
        Schema::table('fee_tariffs', function (Blueprint $table) {
            $table->decimal('amount', 12, 2)->nullable()->default(0)->change();
            $table->foreignId('cash_account_id')->nullable()->after('amount')->constrained('cash_accounts')->nullOnDelete();
            $table->foreignId('income_category_id')->nullable()->after('cash_account_id')->constrained('income_categories')->nullOnDelete();
        });

        // 2. Buat tabel student_fee_tariffs untuk menyimpan nominal khusus per siswa
        Schema::create('student_fee_tariffs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('fee_tariff_id')->constrained('fee_tariffs')->cascadeOnDelete();
            $table->decimal('custom_amount', 12, 2);
            $table->string('notes')->nullable(); // Alasan: Beasiswa, Saudara Kandung, Diskon Khusus, dll.
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['student_id', 'fee_tariff_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_fee_tariffs');

        Schema::table('fee_tariffs', function (Blueprint $table) {
            $table->dropForeign(['cash_account_id']);
            $table->dropForeign(['income_category_id']);
            $table->dropColumn(['cash_account_id', 'income_category_id']);
            $table->decimal('amount', 12, 2)->nullable(false)->change();
        });
    }
};
