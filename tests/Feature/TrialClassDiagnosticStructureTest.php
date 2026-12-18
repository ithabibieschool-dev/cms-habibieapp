<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\SchoolBranch;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Models\TrialClass;
use App\Models\TrialClassDiagnostic;
use App\Models\TrialClassTeacherRecommendation;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrialClassDiagnosticStructureTest extends TestCase
{
    use RefreshDatabase;

    public function test_trial_class_can_have_diagnostics_and_teacher_recommendations(): void
    {
        $branch = SchoolBranch::firstOrCreate(['code' => 'BDG'], ['name' => 'Bandung Branch', 'type' => 'cabang']);

        $grade10 = GradeLevel::create([
            'school_branch_id' => $branch->id,
            'name' => 'Kelas 10 SMP',
            'code' => '10SMP',
            'level_number' => 10,
            'order_index' => 1,
            'is_active' => true,
        ]);

        $subject = Subject::create([
            'school_branch_id' => $branch->id,
            'name' => 'Matematika',
            'code' => 'MTK',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $topic = SubjectTopic::create([
            'subject_id' => $subject->id,
            'grade_level_id' => $grade10->id,
            'name' => 'Bilangan Real',
            'code' => 'BIL',
            'order_index' => 1,
            'is_active' => true,
        ]);

        $levelEasy = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level Mudah',
            'code' => 'EASY',
            'rank_order' => 1,
            'teaching_scope' => 'Operasi Dasar',
            'is_active' => true,
        ]);

        $levelMedium = TopicLevel::create([
            'subject_topic_id' => $topic->id,
            'name' => 'Level Sedang',
            'code' => 'MEDIUM',
            'rank_order' => 2,
            'teaching_scope' => 'Pecahan Desimal',
            'is_active' => true,
        ]);

        $teacher = Employee::create([
            'nip' => 'GUR-01',
            'name' => 'Ustadz Danu',
            'gender' => 'L',
            'type' => 'guru',
            'is_active' => true,
        ]);

        $trialClass = TrialClass::create([
            'registration_number' => 'TC-2026-001',
            'student_name' => 'Fulan bin Fulan',
            'gender' => 'L',
            'parent_name' => 'Ayah Fulan',
            'parent_phone' => '08123456789',
            'target_grade_level_id' => $grade10->id,
            'status' => 'menunggu_jadwal',
        ]);

        // Buat Diagnostic
        $diagnostic = TrialClassDiagnostic::create([
            'trial_class_id' => $trialClass->id,
            'subject_id' => $subject->id,
            'current_grade_level_id' => $grade10->id,
            'recommended_grade_level_id' => $grade10->id,
            'subject_topic_id' => $topic->id,
            'current_topic_level_id' => $levelEasy->id,
            'recommended_topic_level_id' => $levelMedium->id,
            'diagnostic_score' => 78.50,
            'observer_notes' => 'Anak cepat memahami pola tetapi butuh repetisi',
        ]);

        // Buat Rekomendasi Guru
        $recommendation = TrialClassTeacherRecommendation::create([
            'trial_class_id' => $trialClass->id,
            'employee_id' => $teacher->id,
            'subject_id' => $subject->id,
            'match_score' => 95,
            'match_reasons' => ['Kesesuaian Mapel 100%', 'Gaya Ajar Sabar'],
            'is_selected' => true,
        ]);

        // Verifikasi relasi
        $this->assertCount(1, $trialClass->diagnostics);
        $this->assertCount(1, $trialClass->teacherRecommendations);
        $this->assertCount(1, $trialClass->selectedTeacherRecommendations);

        $this->assertEquals($subject->id, $trialClass->diagnostics->first()->subject->id);
        $this->assertEquals($levelEasy->id, $trialClass->diagnostics->first()->currentTopicLevel->id);
        $this->assertEquals($levelMedium->id, $trialClass->diagnostics->first()->recommendedTopicLevel->id);

        $this->assertEquals($teacher->id, $trialClass->teacherRecommendations->first()->teacher->id);
        $this->assertEquals(95, $trialClass->teacherRecommendations->first()->match_score);
        $this->assertTrue($trialClass->teacherRecommendations->first()->is_selected);
    }
}
