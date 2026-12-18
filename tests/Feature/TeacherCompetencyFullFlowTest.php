<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectCategory;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\User;
use App\Services\TeacherCompetencyService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeacherCompetencyFullFlowTest extends TestCase
{
    use RefreshDatabase;

    private User $adminUser;
    private SchoolBranch $branch;
    private TeacherCompetencyService $competencyService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->branch = SchoolBranch::firstOrCreate(
            ['code' => 'HIS-BDG'],
            ['name' => 'Habibie Islamic School Bandung', 'type' => 'cabang']
        );

        $this->adminUser = User::factory()->create();
        $this->adminUser->assignRole('Superadmin');
        $this->actingAs($this->adminUser);

        $this->competencyService = new TeacherCompetencyService();
    }

    /**
     * Skenario End-to-End Lengkap Layer 2:
     * 1. Struktur Akademik:
     *    - Kelas 10 SMP & 11 SMP
     *    - Mapel: Matematika & Bahasa Indonesia
     *    - Materi Matematika 10 SMP: Bilangan -> Level Mudah, Level Sedang, Level Sukar
     *    - Materi Bahasa Indonesia 10 SMP: Membaca -> Level Mudah
     * 2. Profiling Guru:
     *    - Guru Ahmad (Guru A): Menguasai Matematika & B.Inggris, Kelas 10 & 11 SMP, Bilangan Level Mudah & Sedang.
     *    - Guru Budi (Guru B): Menguasai Matematika, Kelas 10 SMP, Bilangan Level Sukar (Olimpiade).
     *    - Guru Citra (Guru C): Menguasai Bahasa Indonesia, Kelas 10 SMP, Membaca Level Mudah.
     * 3. Matching Engine & Rekomendasi:
     *    - Siswa butuh Matematika 10 SMP Level Mudah -> Rekomendasi #1: Guru Ahmad.
     *    - Siswa butuh Matematika 10 SMP Level Sukar -> Rekomendasi #1: Guru Budi.
     *    - Siswa butuh B. Indonesia 10 SMP Level Mudah -> Rekomendasi #1: Guru Citra.
     */
    public function test_multi_teacher_profiling_and_matching_recommendation_flow(): void
    {
        // 1. Setup Tingkatan
        $grade10 = GradeLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Kelas 10 SMP',
            'code' => '10SMP',
            'level_number' => 10,
            'order_index' => 1,
            'is_active' => true,
        ]);
        $grade11 = GradeLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Kelas 11 SMP',
            'code' => '11SMP',
            'level_number' => 11,
            'order_index' => 2,
            'is_active' => true,
        ]);

        // Kategori
        $catUmum = SubjectCategory::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Pelajaran Umum',
            'code' => 'UMUM',
            'order_index' => 1,
            'is_active' => true,
        ]);

        // Mapel
        $mapelMatematika = Subject::create([
            'school_branch_id' => $this->branch->id,
            'subject_category_id' => $catUmum->id,
            'name' => 'Matematika',
            'code' => 'MTK',
            'order_index' => 1,
            'is_active' => true,
        ]);
        $mapelBahasaIndonesia = Subject::create([
            'school_branch_id' => $this->branch->id,
            'subject_category_id' => $catUmum->id,
            'name' => 'Bahasa Indonesia',
            'code' => 'BIN',
            'order_index' => 2,
            'is_active' => true,
        ]);

        // Materi Matematika Kelas 10 SMP: Bilangan
        $topicBilangan = SubjectTopic::create([
            'subject_id' => $mapelMatematika->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Bilangan Real',
            'code' => 'BIL',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $levelMudah = TopicLevel::create([
            'subject_topic_id' => $topicBilangan->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Operasi Dasar & Pecahan',
            'is_active' => true,
        ]);
        $levelSedang = TopicLevel::create([
            'subject_topic_id' => $topicBilangan->id,
            'name' => 'Level Sedang',
            'code' => 'MEDIUM',
            'rank_order' => 2,
            'teaching_scope' => 'FPB, KPK, Desimal',
            'is_active' => true,
        ]);
        $levelSukar = TopicLevel::create([
            'subject_topic_id' => $topicBilangan->id,
            'name' => 'Level Sukar',
            'code' => 'HARD',
            'rank_order' => 3,
            'teaching_scope' => 'Pangkat dan Bentuk Akar Kompleks',
            'is_active' => true,
        ]);

        // Materi Bahasa Indonesia Kelas 10 SMP: Membaca
        $topicMembaca = SubjectTopic::create([
            'subject_id' => $mapelBahasaIndonesia->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Membaca Pemahaman',
            'code' => 'BACA',
            'order_index' => 1,
            'is_active' => true,
        ]);
        $levelMembacaMudah = TopicLevel::create([
            'subject_topic_id' => $topicMembaca->id,
            'name' => 'Level Mudah',
            'code' => 'BACA-EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Membaca Lancar & Menemukan Ide Pokok',
            'is_active' => true,
        ]);

        // 2. Setup Guru
        $guruAhmad = Employee::create([
            'nip' => 'GUR-AHMAD',
            'name' => 'Ustadz Ahmad (Remedial & Dasar)',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $guruAhmad->branches()->attach($this->branch->id, ['is_primary' => true]);

        $guruBudi = Employee::create([
            'nip' => 'GUR-BUDI',
            'name' => 'Ustadz Budi (Spesialis Olimpiade & Sukar)',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $guruBudi->branches()->attach($this->branch->id, ['is_primary' => true]);

        $guruCitra = Employee::create([
            'nip' => 'GUR-CITRA',
            'name' => 'Ustadzah Citra (Bahasa Indonesia)',
            'gender' => 'P',
            'type' => 'guru',
            'is_active' => true,
        ]);
        $guruCitra->branches()->attach($this->branch->id, ['is_primary' => true]);

        // Sync Profil Keahlian Guru Ahmad via HTTP PUT
        $responseAhmad = $this->put(route('academic.teachers.competencies.update', $guruAhmad->id), [
            'subject_ids' => [$mapelMatematika->id],
            'grade_level_ids' => [$grade10->id, $grade11->id],
            'topic_level_ids' => [$levelMudah->id, $levelSedang->id],
            'specialization_notes' => 'Ahli remedial dan penguatan konsep dasar',
            'teaching_styles' => ['Visual', 'Sabar & Bertahap'],
            'max_student_capacity' => 12,
        ]);
        $responseAhmad->assertRedirect();

        // Sync Profil Keahlian Guru Budi via HTTP PUT
        $responseBudi = $this->put(route('academic.teachers.competencies.update', $guruBudi->id), [
            'subject_ids' => [$mapelMatematika->id],
            'grade_level_ids' => [$grade10->id],
            'topic_level_ids' => [$levelSedang->id, $levelSukar->id],
            'specialization_notes' => 'Ahli persiapan kompetisi matematika & materi sukar',
            'teaching_styles' => ['Akselerasi & Tantangan', 'Logika Kuat'],
            'max_student_capacity' => 8,
        ]);
        $responseBudi->assertRedirect();

        // Sync Profil Keahlian Guru Citra via HTTP PUT
        $responseCitra = $this->put(route('academic.teachers.competencies.update', $guruCitra->id), [
            'subject_ids' => [$mapelBahasaIndonesia->id],
            'grade_level_ids' => [$grade10->id],
            'topic_level_ids' => [$levelMembacaMudah->id],
            'specialization_notes' => 'Literasi membaca dan pemahaman teks',
            'teaching_styles' => ['Diskusi', 'Praktik Langsung'],
            'max_student_capacity' => 15,
        ]);
        $responseCitra->assertRedirect();

        // 3. Testing Rekomendasi Guru untuk Siswa Baru Trial Class
        // Kasus 1: Siswa butuh Matematika 10 SMP di Level Mudah
        $matchResponse1 = $this->getJson(route('academic.teachers.match-query', [
            'branch_id' => $this->branch->id,
            'subject_id' => $mapelMatematika->id,
            'grade_level_id' => $grade10->id,
            'topic_level_id' => $levelMudah->id,
        ]));
        $matchResponse1->assertOk();
        $matches1 = $matchResponse1->json('matches');
        // Guru Ahmad harus ranking #1 dengan perfect match 100%
        $this->assertEquals($guruAhmad->id, $matches1[0]['teacher']['id']);
        $this->assertEquals(100, $matches1[0]['match_score']);
        $this->assertTrue($matches1[0]['is_perfect_match']);

        // Kasus 2: Siswa butuh Matematika 10 SMP di Level Sukar
        $matchResponse2 = $this->getJson(route('academic.teachers.match-query', [
            'branch_id' => $this->branch->id,
            'subject_id' => $mapelMatematika->id,
            'grade_level_id' => $grade10->id,
            'topic_level_id' => $levelSukar->id,
        ]));
        $matchResponse2->assertOk();
        $matches2 = $matchResponse2->json('matches');
        // Guru Budi harus ranking #1 dengan perfect match 100%
        $this->assertEquals($guruBudi->id, $matches2[0]['teacher']['id']);
        $this->assertEquals(100, $matches2[0]['match_score']);
        $this->assertTrue($matches2[0]['is_perfect_match']);

        // Kasus 3: Siswa butuh Bahasa Indonesia 10 SMP di Level Mudah
        $matchResponse3 = $this->getJson(route('academic.teachers.match-query', [
            'branch_id' => $this->branch->id,
            'subject_id' => $mapelBahasaIndonesia->id,
            'grade_level_id' => $grade10->id,
            'topic_level_id' => $levelMembacaMudah->id,
        ]));
        $matchResponse3->assertOk();
        $matches3 = $matchResponse3->json('matches');
        // Guru Citra harus ranking #1 dengan perfect match 100%
        $this->assertEquals($guruCitra->id, $matches3[0]['teacher']['id']);
        $this->assertEquals(100, $matches3[0]['match_score']);
        $this->assertTrue($matches3[0]['is_perfect_match']);

        // Kasus 4: Multi-rekomendasi guru (Tingkat & Mapel sama: Level Sedang Matematika dipegang OLEH KEDUANYA: Ahmad & Budi)
        $matchResponse4 = $this->getJson(route('academic.teachers.match-query', [
            'branch_id' => $this->branch->id,
            'subject_id' => $mapelMatematika->id,
            'grade_level_id' => $grade10->id,
            'topic_level_id' => $levelSedang->id,
        ]));
        $matchResponse4->assertOk();
        $matches4 = $matchResponse4->json('matches');
        // Kedua guru harus memiliki skor 100% (multi-guru rekomendasi)
        $this->assertEquals(100, $matches4[0]['match_score']);
        $this->assertEquals(100, $matches4[1]['match_score']);
    }
}

