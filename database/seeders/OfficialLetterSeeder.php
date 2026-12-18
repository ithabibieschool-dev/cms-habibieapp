<?php

namespace Database\Seeders;

use App\Models\IncomingLetter;
use App\Models\LetterTemplate;
use App\Models\OfficialLetter;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class OfficialLetterSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $templates = [
            [
                'code' => 'sk_aktif',
                'name' => 'Surat Keterangan Siswa Aktif',
                'letter_type' => 'siswa',
                'code_format' => '421.2/[NOMOR]/SK-AKTIF/SKB/[ROMAN_MONTH]/[YEAR]',
                'signatory_title' => 'Kepala Sekolah',
                'signatory_name' => 'Dr. H. Muhammad Habibie, M.Pd.',
                'content_template' => "Yang bertanda tangan di bawah ini Kepala {nama_sekolah}, dengan ini menerangkan dengan sebenarnya bahwa:\n\nNama Siswa: {nama_siswa}\nNomor Induk Siswa (NIS): {nis}\nNISN: {nisn}\nTempat, Tanggal Lahir: {ttl}\nKelas / Tingkat: {kelas}\nJalur Pendidikan: {jalur_belajar}\nNama Orang Tua / Wali: {nama_ortu}\nAlamat Domisili: {alamat}\n\nAdalah benar peserta didik yang aktif belajar dan terdaftar pada Tahun Ajaran {tahun_ajaran} di {nama_sekolah}.\n\nDemikian surat keterangan ini dibuat dengan sebenarnya atas permohonan yang bersangkutan untuk keperluan: {peruntukan}.",
                'is_active' => true,
            ],
            [
                'code' => 'sk_mutasi',
                'name' => 'Surat Keterangan Rekomendasi Pindah / Mutasi Keluar',
                'letter_type' => 'siswa',
                'code_format' => '421.2/[NOMOR]/SK-MUTASI/SKB/[ROMAN_MONTH]/[YEAR]',
                'signatory_title' => 'Kepala Sekolah',
                'signatory_name' => 'Dr. H. Muhammad Habibie, M.Pd.',
                'content_template' => "Yang bertanda tangan di bawah ini Kepala {nama_sekolah}, dengan ini memberikan rekomendasi persetujuan pindah sekolah / mutasi keluar kepada:\n\nNama Siswa: {nama_siswa}\nNomor Induk Siswa (NIS): {nis}\nNISN: {nisn}\nKelas Asal: {kelas}\nJalur Belajar: {jalur_belajar}\n\nSesuai dengan surat permohonan tertulis dari orang tua/wali murid, siswa tersebut pindah ke:\nSekolah Tujuan: {sekolah_tujuan}\nAlasan Pindah: {alasan_pindah}\n\nSeluruh kewajiban administratif dan data rapor kesiswaan telah diselesaikan dengan baik.",
                'is_active' => true,
            ],
            [
                'code' => 'sk_dispensasi',
                'name' => 'Surat Dispensasi / Izin Mengikuti Kegiatan',
                'letter_type' => 'siswa',
                'code_format' => '421.2/[NOMOR]/SK-DISPEN/SKB/[ROMAN_MONTH]/[YEAR]',
                'signatory_title' => 'Kepala Sekolah',
                'signatory_name' => 'Dr. H. Muhammad Habibie, M.Pd.',
                'content_template' => "Yang bertanda tangan di bawah ini Kepala {nama_sekolah}, memberikan izin dispensasi tidak mengikuti kegiatan belajar mengajar sementara waktu kepada:\n\nNama Siswa: {nama_siswa}\nNIS / NISN: {nis} / {nisn}\nKelas: {kelas}\n\nDalam rangka mewakili sekolah/daerah pada agenda kegiatan:\nNama Kegiatan: {nama_kegiatan}\nTempat Pelaksanaan: {lokasi_kegiatan}\nWaktu / Tanggal: {rentang_tanggal}\n\nDemikian surat dispensasi ini diberikan untuk dapat dipergunakan sebagaimana mestinya.",
                'is_active' => true,
            ],
            [
                'code' => 'sk_kelakuan_baik',
                'name' => 'Surat Keterangan Berkelakuan Baik',
                'letter_type' => 'siswa',
                'code_format' => '421.2/[NOMOR]/SK-KB/SKB/[ROMAN_MONTH]/[YEAR]',
                'signatory_title' => 'Kepala Sekolah',
                'signatory_name' => 'Dr. H. Muhammad Habibie, M.Pd.',
                'content_template' => "Yang bertanda tangan di bawah ini Kepala {nama_sekolah}, dengan ini menerangkan bahwa:\n\nNama Siswa: {nama_siswa}\nNIS / NISN: {nis} / {nisn}\nKelas: {kelas}\n\nSelama menjadi peserta didik di {nama_sekolah}, yang bersangkutan senantiasa menunjukkan sikap, budi pekerti, dan kepribadian yang BAIK, serta tidak pernah terlibat dalam tindakan pelanggaran hukum, narkoba, maupun kedisiplinan berat di lingkungan sekolah.\n\nSurat keterangan ini diterbitkan untuk keperluan: {peruntukan}.",
                'is_active' => true,
            ],
        ];

        foreach ($templates as $t) {
            LetterTemplate::updateOrCreate(['code' => $t['code']], $t);
        }

        // Contoh Data Surat Keluar
        $adminUser = User::first();
        $student = Student::with('currentClass')->first();
        $activeTemplate = LetterTemplate::where('code', 'sk_aktif')->first();

        if ($student && $activeTemplate) {
            OfficialLetter::firstOrCreate(
                ['letter_number' => '421.2/001/SK-AKTIF/SKB/X/2026'],
                [
                    'letter_template_id' => $activeTemplate->id,
                    'letter_type' => 'sk_aktif',
                    'title' => 'Surat Keterangan Siswa Aktif - ' . $student->name,
                    'student_id' => $student->id,
                    'created_by' => $adminUser?->id,
                    'letter_date' => now()->toDateString(),
                    'valid_until' => now()->addMonths(3)->toDateString(),
                    'purpose' => 'Persyaratan Permohonan Beasiswa PIP dan Pembuatan Paspor Belajar',
                    'payload_data' => [
                        'nama_siswa' => $student->name,
                        'nis' => $student->nis,
                        'nisn' => $student->nisn,
                        'kelas' => $student->currentClass?->name ?? 'Fase Fondasi A',
                        'jalur_belajar' => $student->learning_type === 'homeschooling' ? 'Homeschooling / Belajar Mandiri' : 'Reguler',
                        'ttl' => ($student->pob ?? 'Nusantara') . ', ' . ($student->dob ?? '2015-05-10'),
                        'nama_ortu' => $student->father_name ?? $student->mother_name ?? 'Wali Murid',
                        'alamat' => $student->address ?? 'Jl. Merdeka No. 45, Kota Pendidikan',
                    ],
                    'signatory_name' => 'Dr. H. Muhammad Habibie, M.Pd.',
                    'signatory_title' => 'Kepala Sekolah',
                    'verification_code' => 'VLT-' . strtoupper(Str::random(12)),
                    'status' => 'terbit',
                    'notes' => 'Telah diserahkan ke wali murid via layanan loket TU.',
                ]
            );
        }

        // Contoh Data Surat Masuk
        IncomingLetter::firstOrCreate(
            ['agenda_number' => 'SM-202610-001'],
            [
                'reference_number' => '421.1/3890/Disdik/X/2026',
                'sender' => 'Dinas Pendidikan dan Kebudayaan Kota',
                'recipient' => 'Kepala Sekolah',
                'subject' => 'Sosialisasi & Validasi Data Calon Peserta Asesmen Nasional Berbasis Komputer (ANBK) 2026',
                'letter_date' => now()->subDays(5)->toDateString(),
                'received_date' => now()->subDays(3)->toDateString(),
                'urgency' => 'penting',
                'disposition_to' => 'Wakil Kurikulum & Proktor ANBK',
                'disposition_notes' => 'Segera verifikasi daftar nominasi tetap siswa dan kelengkapan lab komputer sebelum tgl 30.',
                'recorded_by' => $adminUser?->id,
                'status' => 'didisposisikan',
            ]
        );

        IncomingLetter::firstOrCreate(
            ['agenda_number' => 'SM-202610-002'],
            [
                'reference_number' => '082/UND/FEST-SAINS/2026',
                'sender' => 'Panitia Festival Robotik & Sains Pelajar Nasional',
                'recipient' => 'Kepala Sekolah / Pembina Ekstrakurikuler',
                'subject' => 'Undangan Partisipasi Lomba Robotika & Inovasi Teknologi Pelajar',
                'letter_date' => now()->subDays(2)->toDateString(),
                'received_date' => now()->subDays(1)->toDateString(),
                'urgency' => 'biasa',
                'disposition_to' => 'Koordinator Ekstrakurikuler Robotik',
                'disposition_notes' => 'Dipersilakan menyeleksi 2 tim perwakilan sekolah.',
                'recorded_by' => $adminUser?->id,
                'status' => 'diterima',
            ]
        );
    }
}
