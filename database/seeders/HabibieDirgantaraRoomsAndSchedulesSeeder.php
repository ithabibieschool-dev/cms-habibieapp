<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\Room;
use App\Models\Schedule;
use App\Models\SchoolBranch;
use App\Models\SchoolClass;
use App\Models\Subject;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class HabibieDirgantaraRoomsAndSchedulesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::transaction(function () {
            $branch = SchoolBranch::where('code', 'HBB-DGT')->first();
            if (!$branch) {
                $this->command?->warn('Cabang Habibie Dirgantara (HBB-DGT) tidak ditemukan. Lewati seeder.');
                return;
            }

            $activeYear = AcademicYear::where('is_active', true)->first() ?? AcademicYear::first();
            if (!$activeYear) {
                $this->command?->warn('Tahun ajaran aktif tidak ditemukan. Lewati seeder.');
                return;
            }

            // 1. Buat Ruangan Khusus Cabang Habibie Dirgantara
            $roomsData = [
                [
                    'code' => 'RK-DGT-01',
                    'name' => 'Ruang Teori Dirgantara 1',
                    'type' => 'kelas_teori',
                    'building' => 'Gedung Dirgantara Lt. 1',
                    'capacity' => 30,
                    'facilities' => ['AC 2 PK', 'Smart TV 65"', 'Whiteboard Magnetik', 'Stopkontak Tiap Meja'],
                    'description' => 'Ruang kelas teori utama jenjang SD & SMP Cabang Habibie Dirgantara.',
                    'is_active' => true,
                ],
                [
                    'code' => 'RK-DGT-02',
                    'name' => 'Ruang Teori Dirgantara 2',
                    'type' => 'kelas_teori',
                    'building' => 'Gedung Dirgantara Lt. 1',
                    'capacity' => 32,
                    'facilities' => ['AC 2 PK', 'Proyektor HD', 'Sound System Mini', 'Whiteboard'],
                    'description' => 'Ruang kelas teori jenjang SMA & Homeschooling Cabang Dirgantara.',
                    'is_active' => true,
                ],
                [
                    'code' => 'LAB-DGT-KOM',
                    'name' => 'Lab Komputer & Coding Dirgantara',
                    'type' => 'laboratorium',
                    'building' => 'Gedung Dirgantara Lt. 2',
                    'capacity' => 25,
                    'facilities' => ['25 PC Core i7', 'LAN Gigabit', 'AC 2x 2 PK', 'Proyektor Smart'],
                    'description' => 'Laboratorium komputasi, CBT, dan praktik coding cabang Dirgantara.',
                    'is_active' => true,
                ],
                [
                    'code' => 'STUDIO-DGT',
                    'name' => 'Studio Kreatif & Praktik Dirgantara',
                    'type' => 'studio_praktik',
                    'building' => 'Gedung Dirgantara Lt. 2',
                    'capacity' => 20,
                    'facilities' => ['Set Podcast & Audio', 'Meja Gambar', 'AC', 'Peralatan Robotika'],
                    'description' => 'Studio karya sains, multimedia, dan kegiatan minat bakat.',
                    'is_active' => true,
                ],
                [
                    'code' => 'BK-DGT',
                    'name' => 'Ruang Bimbingan & Konseling Dirgantara',
                    'type' => 'ruang_konseling',
                    'building' => 'Gedung Dirgantara Lt. 1',
                    'capacity' => 8,
                    'facilities' => ['Sofa Konseling', 'AC', 'Rak Dokumen Privasi'],
                    'description' => 'Ruang konsultasi psikologis, pendampingan minat bakat, dan konseling siswa/ortu.',
                    'is_active' => true,
                ],
            ];

            $createdRooms = [];
            foreach ($roomsData as $rData) {
                $createdRooms[$rData['code']] = Room::updateOrCreate(
                    ['code' => $rData['code']],
                    array_merge($rData, ['school_branch_id' => $branch->id])
                );
            }

            // 2. Ambil Guru, Rombel, dan Mata Pelajaran
            $guruFauzi = Employee::where('email', 'fauzi.dirgantara@sekolah.sch.id')->first();
            $guruNadia = Employee::where('email', 'nadia.dirgantara@sekolah.sch.id')->first();
            $guruRizky = Employee::where('email', 'rizky.dirgantara@sekolah.sch.id')->first();
            $guruFitri = Employee::where('email', 'fitri.dirgantara@sekolah.sch.id')->first();
            $guruMira  = Employee::where('email', 'mira.dirgantara@sekolah.sch.id')->first();

            $sdClass  = SchoolClass::where('school_branch_id', $branch->id)->where('name', '1-SD Dirgantara')->first();
            $smpClass = SchoolClass::where('school_branch_id', $branch->id)->where('name', '7-SMP Dirgantara')->first();
            $smaClass = SchoolClass::where('school_branch_id', $branch->id)->where('name', '10-SMA Dirgantara')->first();
            $hsClass  = SchoolClass::where('school_branch_id', $branch->id)->where('name', 'HS Mandiri Dirgantara')->first();

            $subjects = Subject::where('is_active', true)->get()->keyBy(fn($s) => Str::lower($s->name));

            // Helper cari mapel yang mirip atau ambil mapel pertama yang ada
            $findSubject = function (string $keyword) use ($subjects) {
                foreach ($subjects as $name => $subj) {
                    if (str_contains($name, strtolower($keyword))) {
                        return $subj;
                    }
                }
                return $subjects->first();
            };

            $subMath    = $findSubject('matematika');
            $subEnglish = $findSubject('inggris');
            $subIndo    = $findSubject('indonesia');
            $subIpa     = $findSubject('ipa') ?? $findSubject('alam') ?? $findSubject('fisika');
            $subBk      = $findSubject('bimbingan') ?? $findSubject('karakter') ?? $subIndo;

            // Kaitkan mata pelajaran binaan ke guru-guru Dirgantara
            if ($guruFauzi && $subMath && $subIndo) {
                $guruFauzi->subjects()->syncWithoutDetaching([$subMath->id, $subIndo->id]);
            }
            if ($guruNadia && $subEnglish && $subIpa) {
                $guruNadia->subjects()->syncWithoutDetaching([$subEnglish->id, $subIpa->id]);
            }
            if ($guruRizky && $subMath && $subIpa) {
                $guruRizky->subjects()->syncWithoutDetaching([$subMath->id, $subIpa->id]);
            }
            if ($guruFitri && $subBk) {
                $guruFitri->subjects()->syncWithoutDetaching([$subBk->id]);
            }

            // 3. Buat Jadwal KBM Sampel untuk Cabang Habibie Dirgantara
            $schedulesToCreate = [];

            // A. Kelas 1-SD Dirgantara
            if ($sdClass && $guruFauzi && $subIndo && $subMath) {
                $schedulesToCreate[] = [
                    'academic_year_id' => $activeYear->id,
                    'school_class_id' => $sdClass->id,
                    'subject_id' => $subIndo->id,
                    'employee_id' => $guruFauzi->id,
                    'day_of_week' => 'Senin',
                    'start_time' => '07:30',
                    'end_time' => '09:00',
                    'room_id' => $createdRooms['RK-DGT-01']->id,
                    'room' => $createdRooms['RK-DGT-01']->name,
                    'topic' => 'Pengenalan Huruf & Membaca Nyaring',
                    'is_active' => true,
                ];
                $schedulesToCreate[] = [
                    'academic_year_id' => $activeYear->id,
                    'school_class_id' => $sdClass->id,
                    'subject_id' => $subMath->id,
                    'employee_id' => $guruFauzi->id,
                    'day_of_week' => 'Selasa',
                    'start_time' => '07:30',
                    'end_time' => '09:00',
                    'room_id' => $createdRooms['RK-DGT-01']->id,
                    'room' => $createdRooms['RK-DGT-01']->name,
                    'topic' => 'Operasi Hitung Bilangan 1-20',
                    'is_active' => true,
                ];
            }

            // B. Kelas 7-SMP Dirgantara
            if ($smpClass && $guruNadia && $subEnglish && $subIpa) {
                $schedulesToCreate[] = [
                    'academic_year_id' => $activeYear->id,
                    'school_class_id' => $smpClass->id,
                    'subject_id' => $subEnglish->id,
                    'employee_id' => $guruNadia->id,
                    'day_of_week' => 'Senin',
                    'start_time' => '09:30',
                    'end_time' => '11:00',
                    'room_id' => $createdRooms['RK-DGT-01']->id,
                    'room' => $createdRooms['RK-DGT-01']->name,
                    'topic' => 'Introduction and Daily Greetings',
                    'is_active' => true,
                ];
                $schedulesToCreate[] = [
                    'academic_year_id' => $activeYear->id,
                    'school_class_id' => $smpClass->id,
                    'subject_id' => $subIpa->id,
                    'employee_id' => $guruNadia->id,
                    'day_of_week' => 'Rabu',
                    'start_time' => '08:00',
                    'end_time' => '10:00',
                    'room_id' => $createdRooms['LAB-DGT-KOM']->id,
                    'room' => $createdRooms['LAB-DGT-KOM']->name,
                    'topic' => 'Praktikum Pengukuran dan Alat Ukur Digital',
                    'is_active' => true,
                ];
            }

            // C. Kelas 10-SMA Dirgantara
            if ($smaClass && $guruRizky && $subMath) {
                $schedulesToCreate[] = [
                    'academic_year_id' => $activeYear->id,
                    'school_class_id' => $smaClass->id,
                    'subject_id' => $subMath->id,
                    'employee_id' => $guruRizky->id,
                    'day_of_week' => 'Senin',
                    'start_time' => '08:00',
                    'end_time' => '10:00',
                    'room_id' => $createdRooms['RK-DGT-02']->id,
                    'room' => $createdRooms['RK-DGT-02']->name,
                    'topic' => 'Eksponen dan Logaritma Lanjut',
                    'is_active' => true,
                ];
                $schedulesToCreate[] = [
                    'academic_year_id' => $activeYear->id,
                    'school_class_id' => $smaClass->id,
                    'subject_id' => $subMath->id,
                    'employee_id' => $guruRizky->id,
                    'day_of_week' => 'Kamis',
                    'start_time' => '10:15',
                    'end_time' => '11:45',
                    'room_id' => $createdRooms['RK-DGT-02']->id,
                    'room' => $createdRooms['RK-DGT-02']->name,
                    'topic' => 'Vektor dan Aplikasi Fisika',
                    'is_active' => true,
                ];
            }

            // D. Homeschooling Mandiri Dirgantara
            if ($hsClass && $guruFitri && $subBk) {
                $schedulesToCreate[] = [
                    'academic_year_id' => $activeYear->id,
                    'school_class_id' => $hsClass->id,
                    'subject_id' => $subBk->id,
                    'employee_id' => $guruFitri->id,
                    'day_of_week' => 'Jumat',
                    'start_time' => '08:30',
                    'end_time' => '10:00',
                    'room_id' => $createdRooms['BK-DGT']->id,
                    'room' => $createdRooms['BK-DGT']->name,
                    'topic' => 'Self-Regulated Learning & Goal Setting',
                    'is_active' => true,
                ];
            }

            foreach ($schedulesToCreate as $sched) {
                Schedule::updateOrCreate(
                    [
                        'academic_year_id' => $sched['academic_year_id'],
                        'school_class_id' => $sched['school_class_id'],
                        'day_of_week' => $sched['day_of_week'],
                        'start_time' => $sched['start_time'],
                    ],
                    $sched
                );
            }
        });
    }
}
