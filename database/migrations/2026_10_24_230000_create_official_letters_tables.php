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
        // 1. Tabel Templat Format Surat Dinas
        Schema::create('letter_templates', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique(); // sk_aktif, sk_mutasi, sk_dispensasi, sk_kelakuan_baik
            $table->string('name'); // Nama templat surat
            $table->enum('letter_type', ['siswa', 'pegawai', 'umum'])->default('siswa');
            $table->string('code_format')->default('[NOMOR]/SK/[KODE]/[ROMAN_MONTH]/[YEAR]'); // Format nomor dinas
            $table->longText('content_template'); // Isi surat dengan placeholder variabel {nama_siswa}, dll
            $table->string('signatory_title')->default('Kepala Sekolah');
            $table->string('signatory_name')->default('Dr. H. Muhammad Habibie, M.Pd.');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Tabel Surat Keluar Resmi (E-Surat Dinamis & Verifikasi QR)
        Schema::create('official_letters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('letter_template_id')->nullable()->constrained('letter_templates')->nullOnDelete();
            $table->string('letter_number')->unique(); // 421.2/012/SK-AKTIF/SKB/X/2026
            $table->string('reference_number')->nullable(); // No surat rujukan/permohonan pemohon
            $table->string('letter_type'); // sk_aktif, sk_mutasi, sk_dispensasi, sk_kelakuan_baik, lainnya
            $table->string('title'); // Judul surat resmi
            $table->foreignId('student_id')->nullable()->constrained('students')->nullOnDelete();
            $table->foreignId('employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->date('letter_date');
            $table->date('valid_until')->nullable();
            $table->text('purpose')->nullable(); // Keperluan/peruntukan surat
            $table->json('payload_data')->nullable(); // Snapshot data siswa/pegawai saat surat terbit
            $table->longText('content_html')->nullable(); // Final HTML siap cetak
            $table->string('verification_code', 32)->unique(); // Kode acak unik 16-32 karakter untuk verifikasi QR publik
            $table->text('qr_signature')->nullable();
            $table->string('signatory_name');
            $table->string('signatory_title');
            $table->enum('status', ['draft', 'terbit', 'arsip', 'batal'])->default('terbit');
            $table->text('cancellation_reason')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['letter_type', 'letter_date']);
            $table->index('status');
        });

        // 3. Tabel Buku Agenda Surat Masuk (Incoming Letters)
        Schema::create('incoming_letters', function (Blueprint $table) {
            $table->id();
            $table->string('reference_number'); // Nomor surat fisik asal pengirim
            $table->string('sender'); // Instansi/Pihak pengirim
            $table->string('recipient')->default('Kepala Sekolah'); // Pihak penerima/tujuan
            $table->string('subject'); // Perihal/isi ringkas
            $table->date('letter_date'); // Tanggal surat asal
            $table->date('received_date'); // Tanggal diterima di Tata Usaha
            $table->string('agenda_number')->unique(); // Nomor agenda internal TU (SM-202610-001)
            $table->enum('urgency', ['biasa', 'penting', 'segera', 'rahasia'])->default('biasa');
            $table->string('disposition_to')->nullable(); // Pejabat tujuan disposisi
            $table->text('disposition_notes')->nullable(); // Catatan arahan disposisi
            $table->string('file_path')->nullable(); // Berkas scan PDF/foto surat masuk
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('status', ['diterima', 'didisposisikan', 'diproses', 'selesai'])->default('diterima');
            $table->timestamps();

            $table->index(['received_date', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('incoming_letters');
        Schema::dropIfExists('official_letters');
        Schema::dropIfExists('letter_templates');
    }
};
