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
        // 1. Akun Kas / Bank (Tempat penyimpanan kas sekolah)
        Schema::create('cash_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100); // contoh: "Kas Tunai Bendahara", "BCA Operasional Sekolah"
            $table->enum('type', ['tunai', 'bank', 'dompet_digital'])->default('tunai');
            $table->string('bank_name', 50)->nullable(); // contoh: "BCA", "BSI", "Mandiri"
            $table->string('account_number', 50)->nullable(); // No rekening bank
            $table->string('account_holder', 100)->nullable(); // Atas nama rekening
            $table->decimal('initial_balance', 15, 2)->default(0); // Saldo awal
            $table->decimal('current_balance', 15, 2)->default(0); // Saldo berjalan
            $table->boolean('is_active')->default(true);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['is_active', 'type']);
        });

        // 2. Kategori Pengeluaran / Pos Beban Operasional
        Schema::create('expense_categories', function (Blueprint $table) {
            $table->id();
            $table->string('code', 30)->unique(); // contoh: EXP-UTL, EXP-ATK, EXP-HRD
            $table->string('name', 100); // contoh: "Utilitas (Listrik, Air, Internet)"
            $table->enum('type', [
                'operasional',    // Operasional rutin (listrik, internet, konsumsi)
                'modal_aset',     // Pembelian inventaris, sarana fisik
                'gaji_honor',     // Honor & gaji guru/staf
                'kegiatan_siswa', // Biaya field trip, acara pentas, lomba
                'lain_lain'
            ])->default('operasional');
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'type']);
        });

        // 3. Buku Kas Umum / Transaksi Keuangan Sekolah (Cash Transactions)
        Schema::create('cash_transactions', function (Blueprint $table) {
            $table->id();
            $table->string('transaction_number', 50)->unique(); // contoh: BKM-202610-0001 (Masuk), BKK-202610-0001 (Keluar)
            $table->foreignId('cash_account_id')->constrained('cash_accounts')->restrictOnDelete();
            $table->enum('type', ['in', 'out']); // 'in' = Kas Masuk, 'out' = Kas Keluar

            // Kategori pengeluaran (wajib untuk tipe 'out')
            $table->foreignId('expense_category_id')->nullable()->constrained('expense_categories')->nullOnDelete();

            // Asal penerimaan atau jenis transaksi
            $table->enum('source_type', [
                'student_billing',   // Pembayaran SPP / uang masuk siswa
                'operational',       // Biaya operasional rutin
                'donation_grant',    // Hibah / donasi / dana BOS yayasan
                'asset_purchase',    // Belanja sarpras / aset
                'payroll',           // Penggajian / honor pengajar
                'other'              // Lain-lain
            ])->default('operational');

            // Opsional: terhubung ke data pembayaran siswa jika sumbernya pembayaran tagihan SPP
            $table->foreignId('student_payment_id')->nullable()->constrained('student_payments')->nullOnDelete();

            $table->date('transaction_date');
            $table->decimal('amount', 15, 2);

            $table->enum('payment_method', [
                'tunai',
                'transfer_bank',
                'qris',
                'lainnya'
            ])->default('tunai');

            $table->string('recipient_or_payer', 150)->nullable(); // Pihak ketiga: penerima kas atau penyetor
            $table->string('reference_number', 100)->nullable(); // Nomor struk / no resi / ref bank
            $table->text('description'); // Keterangan transaksi
            $table->string('receipt_file')->nullable(); // Foto / berkas scan kuitansi/nota
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete(); // Petugas bendahara

            $table->timestamps();

            $table->index(['transaction_date', 'type']);
            $table->index(['cash_account_id', 'transaction_date']);
            $table->index(['expense_category_id', 'transaction_date']);
            $table->index(['source_type', 'transaction_date']);
        });

        // 4. Rencana Anggaran Biaya (RAB / Budgeting)
        Schema::create('budget_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('expense_category_id')->constrained('expense_categories')->cascadeOnDelete();
            $table->string('fiscal_year', 10); // misal: "2026/2027"
            $table->string('semester_or_period', 30); // misal: "Semester 1", "Semester 2", "Tahunan"
            $table->decimal('allocated_amount', 15, 2)->default(0); // Pagu anggaran yang dialokasikan
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['academic_year_id', 'expense_category_id', 'semester_or_period'], 'budget_unique_plan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('budget_plans');
        Schema::dropIfExists('cash_transactions');
        Schema::dropIfExists('expense_categories');
        Schema::dropIfExists('cash_accounts');
    }
};
