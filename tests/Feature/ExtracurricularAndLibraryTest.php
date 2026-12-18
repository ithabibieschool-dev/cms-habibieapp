<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\Extracurricular;
use App\Models\ExtracurricularMember;
use App\Models\GradeLevel;
use App\Models\LibraryBook;
use App\Models\LibraryLoan;
use App\Models\Room;
use App\Models\SchoolClass;
use App\Models\Semester;
use App\Models\Student;
use App\Models\User;
use App\Services\ReportCardService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ExtracurricularAndLibraryTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;
    protected User $teacherUser;
    protected User $studentUser;
    protected Employee $teacher;
    protected AcademicYear $academicYear;
    protected Semester $semester;
    protected SchoolClass $schoolClass;
    protected Student $student;
    protected Room $room;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->adminUser = User::factory()->create(['name' => 'Admin Sekolah']);
        $this->adminUser->assignRole('Admin');

        $this->teacherUser = User::factory()->create(['name' => 'Coach Raka Pratama']);
        $this->teacherUser->assignRole('Guru');

        $this->teacher = Employee::create([
            'user_id' => $this->teacherUser->id,
            'nip' => '199001012018011002',
            'name' => 'Coach Raka Pratama',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $this->academicYear = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $this->semester = Semester::create([
            'academic_year_id' => $this->academicYear->id,
            'name' => 'Semester Ganjil 2026/2027',
            'semester_number' => 1,
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 8',
            'level_number' => 8,
        ]);

        $this->schoolClass = SchoolClass::create([
            'academic_year_id' => $this->academicYear->id,
            'grade_level_id' => $gradeLevel->id,
            'homeroom_teacher_id' => $this->teacher->id,
            'name' => 'VIII Inovasi',
            'capacity' => 25,
        ]);

        $this->studentUser = User::factory()->create(['name' => 'Arya Stark']);
        $this->studentUser->assignRole('Siswa');

        $this->student = Student::create([
            'user_id' => $this->studentUser->id,
            'nis' => '20260801',
            'nisn' => '0098765432',
            'name' => 'Arya Stark',
            'gender' => 'P',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'current_class_id' => $this->schoolClass->id,
        ]);

        $this->room = Room::create([
            'code' => 'LAB-ROB-01',
            'name' => 'Studio Robotik & IoT',
            'type' => 'laboratorium',
            'capacity' => 20,
            'is_active' => true,
        ]);
    }

    public function test_can_create_extracurricular_enroll_student_record_attendance_and_sync_to_report_card(): void
    {
        // 1. Buat klub ekstrakurikuler
        $response = $this->actingAs($this->adminUser)->post(route('extracurriculars.store'), [
            'name' => 'Klub Robotik & Otomasi',
            'category' => 'sains_teknologi',
            'instructor_id' => $this->teacher->id,
            'room_id' => $this->room->id,
            'day_of_week' => 'Jumat',
            'start_time' => '15:00',
            'end_time' => '17:00',
            'quota' => 15,
            'description' => 'Pengembangan robot mikrokontroler dan sensor IoT.',
            'is_active' => true,
        ]);

        $response->assertRedirect();
        $club = Extracurricular::where('name', 'Klub Robotik & Otomasi')->firstOrFail();
        $this->assertEquals($this->teacher->id, $club->instructor_id);

        // 2. Daftarkan siswa ke klub ekskul pada semester aktif
        $enrollRes = $this->actingAs($this->teacherUser)->post(route('extracurriculars.members.store', $club->id), [
            'student_id' => $this->student->id,
            'semester_id' => $this->semester->id,
        ]);
        $enrollRes->assertRedirect();

        $member = ExtracurricularMember::where('extracurricular_id', $club->id)
            ->where('student_id', $this->student->id)
            ->firstOrFail();

        // 3. Catat presensi latihan mingguan (2 kali hadir)
        $attRes1 = $this->actingAs($this->teacherUser)->post(route('extracurriculars.attendances.store', $club->id), [
            'semester_id' => $this->semester->id,
            'date' => '2026-08-07',
            'topic' => 'Pengenalan Arduino & Sensor Ultrasonik',
            'attendances' => [
                ['student_id' => $this->student->id, 'status' => 'hadir', 'notes' => 'Merakit rangkaian dengan cepat'],
            ],
        ]);
        $attRes1->assertRedirect();

        $attRes2 = $this->actingAs($this->teacherUser)->post(route('extracurriculars.attendances.store', $club->id), [
            'semester_id' => $this->semester->id,
            'date' => '2026-08-14',
            'topic' => 'Pemrograman Line Follower',
            'attendances' => [
                ['student_id' => $this->student->id, 'status' => 'hadir', 'notes' => 'Kalibrasi PID tuntas'],
            ],
        ]);
        $attRes2->assertRedirect();

        // 4. Berikan nilai predikat dan deskripsi capaian ekskul
        $evalRes = $this->actingAs($this->teacherUser)->patch(route('extracurriculars.members.evaluate', $member->id), [
            'predicate' => 'A',
            'achievement_notes' => 'Sangat mahir merancang logika sensor robotik dan aktif membimbing rekan tim.',
        ]);
        $evalRes->assertRedirect();

        // 5. Pastikan terintegrasi otomatis ke ReportCardService::generateStudentReport()
        $reportCardService = app(ReportCardService::class);
        $reportData = $reportCardService->generateStudentReport($this->student->id, $this->semester->id);

        $this->assertArrayHasKey('extracurricular_activities', $reportData);
        $this->assertCount(1, $reportData['extracurricular_activities']);
        $this->assertEquals('Klub Robotik & Otomasi', $reportData['extracurricular_activities'][0]['name']);
        $this->assertEquals('A', $reportData['extracurricular_activities'][0]['predicate']);
        $this->assertEquals(100.0, $reportData['extracurricular_activities'][0]['attendance_rate']);
        $this->assertStringContainsString('Sangat mahir merancang logika sensor robotik', $reportData['extracurricular_activities'][0]['description']);
    }

    public function test_extracurricular_enforces_quota_limit(): void
    {
        $club = Extracurricular::create([
            'name' => 'Klub Musik Akustik',
            'category' => 'seni_budaya',
            'instructor_id' => $this->teacher->id,
            'quota' => 1,
            'is_active' => true,
        ]);

        // Siswa pertama berhasil mendaftar
        $this->actingAs($this->adminUser)->post(route('extracurriculars.members.store', $club->id), [
            'student_id' => $this->student->id,
            'semester_id' => $this->semester->id,
        ])->assertRedirect();

        // Siswa kedua ditolak karena kuota penuh (quota = 1)
        $student2 = Student::create([
            'nis' => '20260802',
            'nisn' => '0098765433',
            'name' => 'Bran Stark',
            'gender' => 'L',
            'status' => 'aktif',
            'learning_type' => 'reguler',
            'current_class_id' => $this->schoolClass->id,
        ]);

        $res2 = $this->actingAs($this->adminUser)->post(route('extracurriculars.members.store', $club->id), [
            'student_id' => $student2->id,
            'semester_id' => $this->semester->id,
        ]);
        $res2->assertSessionHasErrors('student_id');
    }

    public function test_can_manage_library_books_ebook_and_calculate_late_fine_on_return(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        // 1. Tambah buku hybrid (fisik + E-Book PDF)
        $pdfFile = UploadedFile::fake()->create('modul-fisika-kuantum.pdf', 512, 'application/pdf');

        $storeRes = $this->actingAs($this->adminUser)->post(route('library.books.store'), [
            'isbn' => '978-602-03-9999-1',
            'code' => 'LIB-FIS-001',
            'title' => 'Pengantar Fisika Kuantum untuk Remaja',
            'author' => 'Prof. Habibie Muda',
            'publisher' => 'Pustaka Sains Nusantara',
            'publish_year' => 2025,
            'category' => 'sains',
            'book_type' => 'hybrid',
            'total_copies' => 2,
            'shelf_location' => 'Rak A-02',
            'late_fee_per_day' => 2500,
            'description' => 'Buku pengayaan fisika modern.',
            'ebook_file' => $pdfFile,
        ]);

        $storeRes->assertRedirect();
        $book = LibraryBook::where('code', 'LIB-FIS-001')->firstOrFail();
        $this->assertEquals(2, $book->available_copies);
        $this->assertNotNull($book->ebook_path);
        // E-Book wajib tersimpan pada disk privat 'local', BUKAN 'public' yang dapat diakses publik tanpa login
        Storage::disk('local')->assertExists($book->ebook_path);
        Storage::disk('public')->assertMissing($book->ebook_path);

        // 2. Pinjam buku menggunakan pencarian/scan NIS siswa (peminjaman mundur 10 hari lalu, jatuh tempo 3 hari lalu -> terlambat 3 hari)
        $borrowedAt = now()->subDays(10)->toDateString();
        $dueDate = now()->subDays(3)->toDateString();

        $loanRes = $this->actingAs($this->adminUser)->post(route('library.loans.store'), [
            'library_book_id' => $book->id,
            'student_identifier' => $this->student->nis, // bisa NIS, NISN, atau ID
            'borrowed_at' => $borrowedAt,
            'due_date' => $dueDate,
            'notes' => 'Kondisi sampul baik',
        ]);
        $loanRes->assertRedirect();

        $book->refresh();
        $this->assertEquals(1, $book->available_copies);

        $loan = LibraryLoan::where('library_book_id', $book->id)
            ->where('student_id', $this->student->id)
            ->firstOrFail();
        $this->assertEquals('dipinjam', $loan->status);

        // 3. Kembalikan buku hari ini -> otomatis hitung denda 3 hari x Rp 2.500 = Rp 7.500 & pulihkan stok
        $returnRes = $this->actingAs($this->adminUser)->patch(route('library.loans.return', $loan->id), [
            'returned_at' => now()->toDateString(),
            'fine_paid' => true,
            'notes' => 'Dikembalikan terlambat 3 hari, denda lunas.',
        ]);
        $returnRes->assertRedirect();

        $loan->refresh();
        $book->refresh();

        $this->assertEquals('dikembalikan', $loan->status);
        $this->assertEquals(3, $loan->days_late);
        $this->assertEquals(7500, (float) $loan->fine_amount);
        $this->assertTrue((bool) $loan->fine_paid);
        $this->assertEquals(2, $book->available_copies);

        // 4. Siswa dapat mengakses berkas E-Book PDF
        $ebookRes = $this->actingAs($this->studentUser)->get(route('library.books.ebook', $book->id));
        $ebookRes->assertOk();
    }
}

