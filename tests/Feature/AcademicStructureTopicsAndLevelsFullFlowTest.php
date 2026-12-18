<?php

namespace Tests\Feature;

use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectCategory;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AcademicStructureTopicsAndLevelsFullFlowTest extends TestCase
{
    use RefreshDatabase;

    private User $adminUser;
    private SchoolBranch $branch;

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
    }

    /**
     * Skenario Realistis Sesuai Permintaan User:
     * 1. Tingkatan: Kelas 10 SMP
     * 2. Kategori: Pelajaran Umum & Lifeskill
     * 3. Mapel:
     *    - Umum: Matematika, Bahasa Inggris
     *    - Lifeskill: Bahasa Indonesia, Pendidikan Kewarganegaraan
     * 4. Pembagian Materi:
     *    - Matematika: Bilangan, Aljabar, Geometri, Uang
     *    - Bahasa Indonesia: Membaca, Menulis, Berbicara
     * 5. Level Pembagian Materi:
     *    - Bilangan: Level Mudah, Level Sedang
     */
    public function test_full_hierarchical_academic_structure_from_grade_to_topic_levels(): void
    {
        $this->actingAs($this->adminUser);

        // 1. Buat Tingkatan Kelas 10 SMP
        $grade10 = GradeLevel::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Kelas 10 SMP',
            'code' => '10SMP',
            'level_number' => 10,
            'order_index' => 1,
            'is_active' => true,
        ]);

        // 2. Buat Kategori: Pelajaran Umum & Lifeskill
        $categoryUmum = SubjectCategory::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Pelajaran Umum',
            'code' => 'UMUM',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $categoryLifeskill = SubjectCategory::create([
            'school_branch_id' => $this->branch->id,
            'name' => 'Lifeskill',
            'code' => 'LIFESKILL',
            'order_index' => 2,
            'is_active' => true,
        ]);

        // 3. Buat Mata Pelajaran
        $mapelMatematika = Subject::create([
            'school_branch_id' => $this->branch->id,
            'subject_category_id' => $categoryUmum->id,
            'name' => 'Matematika',
            'code' => 'MTK',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $mapelBahasaIndonesia = Subject::create([
            'school_branch_id' => $this->branch->id,
            'subject_category_id' => $categoryLifeskill->id,
            'name' => 'Bahasa Indonesia',
            'code' => 'BIN',
            'order_index' => 1,
            'is_active' => true,
        ]);

        // 4. Buat Pembagian Materi untuk Matematika di Kelas 10 SMP
        // Matematika: Bilangan, Aljabar, Geometri, Uang
        $topikBilangan = SubjectTopic::create([
            'subject_id' => $mapelMatematika->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Bilangan',
            'code' => 'BIL',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $topikAljabar = SubjectTopic::create([
            'subject_id' => $mapelMatematika->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Aljabar',
            'code' => 'ALJ',
            'order_index' => 2,
            'is_active' => true,
        ]);

        // Bahasa Indonesia: Membaca, Menulis, Berbicara
        $topikMembaca = SubjectTopic::create([
            'subject_id' => $mapelBahasaIndonesia->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Membaca',
            'code' => 'BACA',
            'order_index' => 1,
            'is_active' => true,
        ]);

        // 5. Seed default level untuk topik Bilangan via HTTP controller
        $seedResponse = $this->post(route('academic.subject-topics.seed-levels', $topikBilangan->id));
        $seedResponse->assertRedirect();
        $seedResponse->assertSessionHas('success');

        // Verifikasi 2 level otomatis terbuat: Mudah & Sedang
        $this->assertCount(2, $topikBilangan->levels()->get());
        $this->assertDatabaseHas('topic_levels', [
            'subject_topic_id' => $topikBilangan->id,
            'name' => 'Level Mudah',
            'rank_order' => 1,
        ]);
        $this->assertDatabaseHas('topic_levels', [
            'subject_topic_id' => $topikBilangan->id,
            'name' => 'Level Sedang',
            'rank_order' => 2,
        ]);

        // 6. Buat custom Level Lanjutan pada Bilangan via HTTP controller
        $createLevelResponse = $this->post(route('academic.subject-topics.levels.store', $topikBilangan->id), [
            'name' => 'Level Sukar',
            'code' => 'SUKAR',
            'rank_order' => 3,
            'teaching_scope' => 'Pangkat pecahan dan logaritma dasar',
            'mastery_indicators' => "1. Mampu menyederhanakan bentuk akar\n2. Mampu menghitung nilai logaritma sederhana",
            'is_active' => true,
        ]);
        $createLevelResponse->assertRedirect();

        $this->assertDatabaseHas('topic_levels', [
            'subject_topic_id' => $topikBilangan->id,
            'name' => 'Level Sukar',
            'rank_order' => 3,
        ]);

        // 7. Verifikasi akses Curriculum Index Page menyertakan data hierarki lengkap
        $indexResponse = $this->get(route('curriculum.index', ['grade_level_id' => $grade10->id]));
        $indexResponse->assertOk();
        $indexResponse->assertInertia(fn ($page) => $page
            ->component('Curriculum/Index')
            ->has('categories')
            ->has('gradeLevels')
            ->has('subjects')
            ->where('selectedGradeLevelId', $grade10->id)
        );

        // 8. Verifikasi Safe-Delete Guard: SubjectTopic yang memiliki Level tidak boleh bisa dihapus sembarangan
        $deleteTopicResponse = $this->delete(route('academic.subject-topics.destroy', $topikBilangan->id));
        $deleteTopicResponse->assertRedirect();
        $deleteTopicResponse->assertSessionHasErrors(['topic']);
        $this->assertDatabaseHas('subject_topics', ['id' => $topikBilangan->id]);

        // Topik Aljabar yang belum punya level bisa dihapus dengan sukses
        $deleteAljabarResponse = $this->delete(route('academic.subject-topics.destroy', $topikAljabar->id));
        $deleteAljabarResponse->assertRedirect();
        $deleteAljabarResponse->assertSessionHas('success');
        $this->assertDatabaseMissing('subject_topics', ['id' => $topikAljabar->id]);
    }
}
