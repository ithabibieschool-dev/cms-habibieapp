<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeacherCompetencyStructureTest extends TestCase
{
    use RefreshDatabase;

    public function test_employee_can_have_multi_subjects_grade_levels_and_topic_levels(): void
    {
        $branch = SchoolBranch::firstOrCreate(['code' => 'BDG'], ['name' => 'Bandung Branch', 'type' => 'cabang']);

        $teacher = Employee::create([
            'nip' => 'GUR-001',
            'name' => 'Ustadz Ahmad Fauzi, M.Pd.',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'specialization_notes' => 'Ahli remedial matematika dasar & penguatan konsep visual',
            'teaching_styles' => ['Visual', 'Sabar & Bertahap'],
            'max_student_capacity' => 15,
            'is_active' => true,
        ]);

        // Hubungkan cabang
        $teacher->branches()->attach($branch->id, ['is_primary' => true]);

        // Buat 2 tingkatan kelas
        $grade10 = GradeLevel::create([
            'school_branch_id' => $branch->id,
            'name' => 'Kelas 10 SMP',
            'code' => '10SMP',
            'level_number' => 10,
            'order_index' => 1,
            'is_active' => true,
        ]);
        $grade11 = GradeLevel::create([
            'school_branch_id' => $branch->id,
            'name' => 'Kelas 11 SMP',
            'code' => '11SMP',
            'level_number' => 11,
            'order_index' => 2,
            'is_active' => true,
        ]);

        // Buat 2 mata pelajaran
        $mapelMatematika = Subject::create([
            'school_branch_id' => $branch->id,
            'name' => 'Matematika',
            'code' => 'MTK',
            'order_index' => 1,
            'is_active' => true,
        ]);
        $mapelFisika = Subject::create([
            'school_branch_id' => $branch->id,
            'name' => 'Fisika Dasar',
            'code' => 'FIS',
            'order_index' => 2,
            'is_active' => true,
        ]);

        // Buat topik & level
        $topicBilangan = SubjectTopic::create([
            'subject_id' => $mapelMatematika->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Bilangan Real',
            'code' => 'BIL-01',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $levelMudah = TopicLevel::create([
            'subject_topic_id' => $topicBilangan->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Operasi hitung dasar',
            'is_active' => true,
        ]);
        $levelSedang = TopicLevel::create([
            'subject_topic_id' => $topicBilangan->id,
            'name' => 'Level Sedang',
            'code' => 'MEDIUM',
            'rank_order' => 2,
            'teaching_scope' => 'Pecahan desimal & persentase',
            'is_active' => true,
        ]);

        // Attach multi-subjects
        $teacher->subjects()->attach([$mapelMatematika->id, $mapelFisika->id]);

        // Attach multi-grades
        $teacher->gradeLevels()->attach([$grade10->id, $grade11->id]);

        // Attach topic levels
        $teacher->topicLevels()->attach([
            $levelMudah->id => ['notes' => 'Sangat direkomendasikan untuk siswa baru'],
            $levelSedang->id => ['notes' => 'Bisa mengajar kelompok belajar'],
        ]);

        // Verifikasi relasi
        $this->assertCount(2, $teacher->subjects);
        $this->assertCount(2, $teacher->gradeLevels);
        $this->assertCount(2, $teacher->topicLevels);
        $this->assertEquals(['Visual', 'Sabar & Bertahap'], $teacher->teaching_styles);
        $this->assertEquals(15, $teacher->max_student_capacity);

        // Verifikasi relasi balik
        $this->assertCount(1, $grade10->teachers);
        $this->assertCount(1, $levelMudah->teachers);
        $this->assertEquals('Sangat direkomendasikan untuk siswa baru', $teacher->topicLevels->first()->pivot->notes);

        // Verifikasi scopes
        $this->assertCount(1, Employee::teachingSubject($mapelMatematika->id)->get());
        $this->assertCount(1, Employee::teachingGrade($grade10->id)->get());
        $this->assertCount(1, Employee::teachingTopicLevel($levelMudah->id)->get());
    }
}
