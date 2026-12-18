<?php

namespace Database\Seeders;

use App\Models\Room;
use App\Models\Schedule;
use Illuminate\Database\Seeder;

class RoomSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roomsData = [
            [
                'name' => 'Ruang 10-IPA-1',
                'code' => 'RK-10-IPA-1',
                'type' => 'kelas_teori',
                'building' => 'Gedung A Lantai 1',
                'capacity' => 36,
                'facilities' => ['AC 2 PK', 'Smart TV 65"', 'Whiteboard Magnetik', 'Speaker Audio', 'Stopkontak Tiap Meja'],
                'description' => 'Ruang kelas teori utama untuk rombongan belajar 10-IPA-1 dilengkapi multimedia.',
                'is_active' => true,
            ],
            [
                'name' => 'Ruang 10-IPS-1',
                'code' => 'RK-10-IPS-1',
                'type' => 'kelas_teori',
                'building' => 'Gedung A Lantai 1',
                'capacity' => 36,
                'facilities' => ['AC 2 PK', 'Proyektor Full HD', 'Whiteboard Magnetik', 'Stopkontak Tiap Meja'],
                'description' => 'Ruang kelas teori rombel 10-IPS-1 dengan sirkulasi udara baik dan proyektor presentasi.',
                'is_active' => true,
            ],
            [
                'name' => 'Ruang 11-IPA-1',
                'code' => 'RK-11-IPA-1',
                'type' => 'kelas_teori',
                'building' => 'Gedung B Lantai 2',
                'capacity' => 36,
                'facilities' => ['AC 2 PK', 'Smart Board Interaktif', 'Whiteboard', 'Sound System Terintegrasi'],
                'description' => 'Ruang kelas teori tingkat 11 IPA dengan fasilitas smart board touch-screen.',
                'is_active' => true,
            ],
            [
                'name' => 'Ruang 11-IPS-1',
                'code' => 'RK-11-IPS-1',
                'type' => 'kelas_teori',
                'building' => 'Gedung B Lantai 2',
                'capacity' => 36,
                'facilities' => ['AC 2 PK', 'Smart TV 65"', 'Whiteboard Magnetik'],
                'description' => 'Ruang kelas teori tingkat 11 IPS dengan display multimedia resolusi tinggi.',
                'is_active' => true,
            ],
            [
                'name' => 'Ruang 12-IPA-1',
                'code' => 'RK-12-IPA-1',
                'type' => 'kelas_teori',
                'building' => 'Gedung B Lantai 3',
                'capacity' => 36,
                'facilities' => ['AC 2 PK', 'Proyektor Smart Laser', 'Whiteboard Magnetik', 'Speaker Audio'],
                'description' => 'Ruang kelas teori persiapan UTBK & ujian tingkat akhir 12 IPA.',
                'is_active' => true,
            ],
            [
                'name' => 'Ruang 12-IPS-1',
                'code' => 'RK-12-IPS-1',
                'type' => 'kelas_teori',
                'building' => 'Gedung B Lantai 3',
                'capacity' => 36,
                'facilities' => ['AC 2 PK', 'Proyektor Full HD', 'Whiteboard Magnetik'],
                'description' => 'Ruang kelas teori persiapan ujian akhir tingkat 12 IPS.',
                'is_active' => true,
            ],
            [
                'name' => 'Lab Komputer 1',
                'code' => 'LAB-KOM-1',
                'type' => 'laboratorium',
                'building' => 'Gedung Sains & IT Lt. 2',
                'capacity' => 40,
                'facilities' => ['40 PC Core i7 RAM 16GB', 'AC 2x 2 PK', 'Jaringan LAN Gigabit', 'Fiber Internet 500Mbps', 'Proyektor Smart'],
                'description' => 'Laboratorium komputer utama untuk praktikum pemrograman web, coding, dan asesmen berbasis komputer.',
                'is_active' => true,
            ],
            [
                'name' => 'Lab Komputer 2 (Multimedia)',
                'code' => 'LAB-KOM-2',
                'type' => 'laboratorium',
                'building' => 'Gedung Sains & IT Lt. 2',
                'capacity' => 36,
                'facilities' => ['36 PC GPU RTX', 'Pen Tablet Grafis Wacom', 'AC 2 PK', 'Software Desain & Video Editor'],
                'description' => 'Laboratorium desain grafis, animasi, editing audio video, dan simulasi multimedia.',
                'is_active' => true,
            ],
            [
                'name' => 'Lab Biologi & Kimia',
                'code' => 'LAB-IPA-1',
                'type' => 'laboratorium',
                'building' => 'Gedung Sains Lt. 1',
                'capacity' => 36,
                'facilities' => ['20 Mikroskop Binokuler Digital', 'Meja Praktikum Tahan Asam', 'Lemari Asam', 'Safety Shower & Eyewash', 'AC'],
                'description' => 'Laboratorium praktikum IPA terpadu untuk pengujian mikroskopis, biologi, dan reaksi kimia aman.',
                'is_active' => true,
            ],
            [
                'name' => 'Lab Fisika Terapan',
                'code' => 'LAB-IPA-2',
                'type' => 'laboratorium',
                'building' => 'Gedung Sains Lt. 1',
                'capacity' => 36,
                'facilities' => ['Kit Praktikum Mekanika & Optik', 'Osiloskop Digital Dual Channel', 'Catu Daya Stabil', 'AC'],
                'description' => 'Laboratorium eksperimen fisika, elektronika dasar, sensor, dan pengukuran presisi.',
                'is_active' => true,
            ],
            [
                'name' => 'Lab Bahasa Interaktif',
                'code' => 'LAB-BAHASA',
                'type' => 'laboratorium',
                'building' => 'Gedung Bahasa Lt. 1',
                'capacity' => 36,
                'facilities' => ['Headset Multimedia Noise Cancelling', 'Sistem Audio Interaktif Master-Student', 'AC', 'Smart TV 75"'],
                'description' => 'Laboratorium pengajaran bahasa Inggris, Arab, dan Mandarin dengan fasilitas rekaman audio interaktif.',
                'is_active' => true,
            ],
            [
                'name' => 'Perpustakaan & Ruang Baca',
                'code' => 'PERPUS-01',
                'type' => 'perpustakaan',
                'building' => 'Gedung Perpustakaan Lt. 1',
                'capacity' => 70,
                'facilities' => ['Katalog Digital OPAC Touchscreen', 'Wi-Fi Hotspot 300Mbps', 'AC Central', 'Bilik Diskusi Akustik', 'Area Baca Lesehan'],
                'description' => 'Pusat literasi digital dan perpustakaan sekolah dengan koleksi buku fisik dan e-book lengkap.',
                'is_active' => true,
            ],
            [
                'name' => 'Aula Utama Graha Cendekia',
                'code' => 'AULA-UTAMA',
                'type' => 'aula',
                'building' => 'Gedung Serbaguna',
                'capacity' => 350,
                'facilities' => ['Panggung Teater 12x6m', 'Videotron P2.5 Indoor 4x3m', 'Line Array Audio System 10000W', 'AC Central 10 PK', 'Lighting Panggung'],
                'description' => 'Aula serbaguna untuk upacara indoor, seminar, pagelaran seni, wisuda, dan pertemuan akbar sekolah.',
                'is_active' => true,
            ],
            [
                'name' => 'Lapangan Olahraga Serbaguna',
                'code' => 'LAP-OUTDOOR',
                'type' => 'lapangan',
                'building' => 'Area Lapangan Terbuka',
                'capacity' => 120,
                'facilities' => ['Lapangan Basket Standar Perbasi', 'Lapangan Futsal Finishing Interlock', 'Tiang Voli Portable', 'Tribun Penonton'],
                'description' => 'Fasilitas olahraga outdoor serbaguna untuk basket, futsal, voli, dan upacara bendera.',
                'is_active' => true,
            ],
            [
                'name' => 'GOR Indoor & Badminton',
                'code' => 'GOR-INDOOR',
                'type' => 'lapangan',
                'building' => 'Gedung Olahraga Tertutup',
                'capacity' => 150,
                'facilities' => ['3 Karpet Lapangan Bulutangkis Vinyl', 'Papan Skor Digital Elektronik', 'Lampu Lapangan 500 Lux', 'Ruang Ganti & Loker'],
                'description' => 'Gedung olahraga indoor multifungsi bebas cuaca hujan/panas untuk KBM PJOK dan ekstrakurikuler.',
                'is_active' => true,
            ],
            [
                'name' => 'Studio Seni Musik & Budaya',
                'code' => 'STUDIO-SENI',
                'type' => 'studio_praktik',
                'building' => 'Gedung Seni & Kreativitas Lt. 1',
                'capacity' => 32,
                'facilities' => ['Set Drum Akustik & Elektrik', 'Gitar & Bass Elektrik + Amplifier', 'Keyboard Synthesizer', 'Gamelan Jawa Laras Pelog/Slendro', 'Peredam Rockwool'],
                'description' => 'Studio kedap suara untuk pelajaran seni musik modern, gamelan tradisional, vokal, dan rekaman audio.',
                'is_active' => true,
            ],
            [
                'name' => 'Ruang Konseling & BK',
                'code' => 'R-BK-01',
                'type' => 'ruang_konseling',
                'building' => 'Gedung Administrasi Lt. 1',
                'capacity' => 8,
                'facilities' => ['Sofa Konseling Nyaman', 'Ruang Mediasi Privat', 'AC 1.5 PK', 'Meja Konsultasi Orang Tua Siswa'],
                'description' => 'Ruang bimbingan dan konseling khusus yang privat, nyaman, dan terjaga kerahasiaan asesmennya.',
                'is_active' => true,
            ],
        ];

        foreach ($roomsData as $data) {
            Room::updateOrCreate(
                ['code' => $data['code']],
                $data
            );
        }

        // Hubungkan teaching_schedules yang ada dengan room_id yang sesuai
        $allRooms = Room::all()->keyBy('name');

        $schedules = Schedule::all();
        foreach ($schedules as $schedule) {
            $roomName = $schedule->room;
            $matchedRoom = null;

            if ($roomName && isset($allRooms[$roomName])) {
                $matchedRoom = $allRooms[$roomName];
            } else {
                // Cari berdasarkan kesamaan nama atau kelas rombel
                if ($schedule->schoolClass) {
                    $className = $schedule->schoolClass->name;
                    $matchedRoom = Room::where('name', 'like', "%{$className}%")->first();
                }

                if (!$matchedRoom && $roomName) {
                    $matchedRoom = Room::where('name', 'like', "%{$roomName}%")->first();
                }

                if (!$matchedRoom) {
                    // Default fallback ke kelas teori pertama
                    $matchedRoom = Room::where('type', 'kelas_teori')->first();
                }
            }

            if ($matchedRoom) {
                $schedule->update([
                    'room_id' => $matchedRoom->id,
                    'room' => $matchedRoom->name,
                ]);
            }
        }
    }
}
