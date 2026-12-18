<?php

namespace Tests\Feature;

use App\Models\HsEvaluation;
use App\Models\HsLearningPlan;
use App\Models\ParentStudent;
use App\Models\Student;
use App\Models\StudentProject;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OneUnitDataAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_student_cannot_perform_staff_or_parent_actions_or_modify_other_students(): void
    {
        $studentUserA = User::factory()->create();
        $studentUserA->assignRole('Siswa');

        $studentA = Student::create([
            'user_id' => $studentUserA->id,
            'name' => 'Siswa A',
            'gender' => 'L',
            'nis' => '50001',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        $studentB = Student::create([
            'name' => 'Siswa B',
            'gender' => 'P',
            'nis' => '50002',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        $planB = HsLearningPlan::create([
            'student_id' => $studentB->id,
            'created_by' => $studentUserA->id,
            'title' => 'Rencana B',
            'target_competencies' => 'Matematika',
            'learning_method' => 'singapore_math',
            'wakasek_status' => 'submitted',
        ]);

        $evalB = HsEvaluation::create([
            'student_id' => $studentB->id,
            'evaluated_by' => $studentUserA->id,
            'evaluation_date' => '2026-12-01',
            'subject_area' => 'Matematika',
            'teacher_notes' => 'Baik',
        ]);

        $projectB = StudentProject::create([
            'student_id' => $studentB->id,
            'title' => 'Proyek B',
            'project_type' => 'personal',
            'stage' => 'ideation',
            'progress_percent' => 10,
        ]);

        // Siswa tidak boleh membuat rencana, review wakasek, agree ortu, evaluasi, feedback ortu, atau support log
        $this->actingAs($studentUserA)->post(route('one-unit-data.plans.store'), [
            'student_id' => $studentA->id,
            'title' => 'Ilegal',
            'target_competencies' => 'X',
            'learning_method' => 'hybrid',
        ])->assertForbidden();

        $this->actingAs($studentUserA)->patch(route('one-unit-data.plans.review', $planB->id), [
            'wakasek_status' => 'approved',
        ])->assertForbidden();

        $this->actingAs($studentUserA)->patch(route('one-unit-data.plans.agree', $planB->id), [
            'parent_agreement_notes' => 'Setuju palsu',
        ])->assertForbidden();

        $this->actingAs($studentUserA)->post(route('one-unit-data.evaluations.store'), [
            'student_id' => $studentA->id,
            'evaluation_date' => '2026-12-01',
            'subject_area' => 'IPA',
            'teacher_notes' => 'Palsu',
        ])->assertForbidden();

        $this->actingAs($studentUserA)->patch(route('one-unit-data.evaluations.parent-feedback', $evalB->id), [
            'parent_feedback' => 'Palsu',
        ])->assertForbidden();

        $this->actingAs($studentUserA)->post(route('one-unit-data.support-logs.store'), [
            'student_id' => $studentA->id,
            'observed_at' => '2026-12-01',
            'focus_area' => 'Fokus',
            'observation_notes' => 'Palsu',
            'mood_score' => 5,
        ])->assertForbidden();

        // Siswa tidak boleh membuat/mengubah workspace siswa lain
        $this->actingAs($studentUserA)->post(route('one-unit-data.future-plans.store'), [
            'student_id' => $studentB->id,
            'career_goal' => 'Dokter',
        ])->assertForbidden();

        $this->actingAs($studentUserA)->post(route('one-unit-data.projects.store'), [
            'student_id' => $studentB->id,
            'title' => 'Proyek Ilegal',
            'project_type' => 'personal',
            'stage' => 'ideation',
            'progress_percent' => 0,
        ])->assertForbidden();

        $this->actingAs($studentUserA)->patch(route('one-unit-data.projects.update', $projectB->id), [
            'stage' => 'completed',
            'progress_percent' => 100,
        ])->assertForbidden();

        // Siswa boleh membuat dan mengupdate proyeknya sendiri (tanpa bisa mengisi mentor_feedback)
        $this->actingAs($studentUserA)->post(route('one-unit-data.projects.store'), [
            'student_id' => $studentA->id,
            'title' => 'Proyek Mandiri A',
            'project_type' => 'personal',
            'stage' => 'planning',
            'progress_percent' => 20,
        ])->assertRedirect();

        $projectA = StudentProject::where('student_id', $studentA->id)->firstOrFail();

        $this->actingAs($studentUserA)->patch(route('one-unit-data.projects.update', $projectA->id), [
            'stage' => 'execution',
            'progress_percent' => 50,
            'mentor_feedback' => 'Nilai A dari diri sendiri',
        ])->assertRedirect();

        $projectA->refresh();
        $this->assertEquals('execution', $projectA->stage);
        $this->assertEquals(50, $projectA->progress_percent);
        $this->assertNull($projectA->mentor_feedback);
    }

    public function test_parent_can_only_agree_or_give_feedback_for_linked_child_and_cannot_review_plan(): void
    {
        $parentUser = User::factory()->create();
        $parentUser->assignRole('Orang Tua');

        $child = Student::create([
            'name' => 'Anak Saya',
            'gender' => 'L',
            'nis' => '60001',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        $other = Student::create([
            'name' => 'Anak Orang Lain',
            'gender' => 'P',
            'nis' => '60002',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        ParentStudent::create([
            'parent_user_id' => $parentUser->id,
            'student_id' => $child->id,
            'relationship' => 'ibu',
            'is_primary' => true,
        ]);

        $childPlan = HsLearningPlan::create([
            'student_id' => $child->id,
            'created_by' => $parentUser->id,
            'title' => 'Rencana Anak',
            'target_competencies' => 'Sains',
            'learning_method' => 'montessori',
            'wakasek_status' => 'approved',
        ]);

        $otherPlan = HsLearningPlan::create([
            'student_id' => $other->id,
            'created_by' => $parentUser->id,
            'title' => 'Rencana Orang Lain',
            'target_competencies' => 'Sains',
            'learning_method' => 'montessori',
            'wakasek_status' => 'approved',
        ]);

        $childEval = HsEvaluation::create([
            'student_id' => $child->id,
            'evaluated_by' => $parentUser->id,
            'evaluation_date' => '2026-12-01',
            'subject_area' => 'Sains',
            'teacher_notes' => 'Bagus',
        ]);

        $otherEval = HsEvaluation::create([
            'student_id' => $other->id,
            'evaluated_by' => $parentUser->id,
            'evaluation_date' => '2026-12-01',
            'subject_area' => 'Sains',
            'teacher_notes' => 'Bagus',
        ]);

        // Orang tua tidak boleh review sebagai Wakasek
        $this->actingAs($parentUser)->patch(route('one-unit-data.plans.review', $childPlan->id), [
            'wakasek_status' => 'approved',
        ])->assertForbidden();

        // Orang tua tidak boleh menyetujui rencana atau memberi feedback untuk anak orang lain
        $this->actingAs($parentUser)->patch(route('one-unit-data.plans.agree', $otherPlan->id), [
            'parent_agreement_notes' => 'Ilegal',
        ])->assertForbidden();

        $this->actingAs($parentUser)->patch(route('one-unit-data.evaluations.parent-feedback', $otherEval->id), [
            'parent_feedback' => 'Ilegal',
        ])->assertForbidden();

        // Orang tua boleh menyetujui rencana dan memberi feedback untuk anaknya sendiri
        $this->actingAs($parentUser)->patch(route('one-unit-data.plans.agree', $childPlan->id), [
            'parent_agreement_notes' => 'Sepakat',
        ])->assertRedirect();

        $this->actingAs($parentUser)->patch(route('one-unit-data.evaluations.parent-feedback', $childEval->id), [
            'parent_feedback' => 'Terima kasih laporannya',
            'parent_rating' => 5,
        ])->assertRedirect();

        $this->assertTrue((bool) $childPlan->fresh()->parent_agreed);
        $this->assertEquals('Terima kasih laporannya', $childEval->fresh()->parent_feedback);
    }

    public function test_authorized_teacher_and_wakasek_can_manage_plans_evaluations_and_support_logs(): void
    {
        $teacher = User::factory()->create();
        $teacher->assignRole('Guru');

        $wakasek = User::factory()->create();
        $wakasek->assignRole('Wakil Kepala Sekolah');

        $student = Student::create([
            'name' => 'Siswa HS',
            'gender' => 'L',
            'nis' => '70001',
            'learning_type' => 'homeschooling',
            'status' => 'aktif',
        ]);

        $this->actingAs($teacher)->post(route('one-unit-data.plans.store'), [
            'student_id' => $student->id,
            'title' => 'Rencana Semester 1',
            'target_competencies' => 'Logika',
            'learning_method' => 'singapore_math',
        ])->assertRedirect();

        $plan = HsLearningPlan::where('student_id', $student->id)->firstOrFail();

        // Guru biasa tidak bisa review sebagai Wakasek
        $this->actingAs($teacher)->patch(route('one-unit-data.plans.review', $plan->id), [
            'wakasek_status' => 'approved',
        ])->assertForbidden();

        // Wakasek bisa review plan
        $this->actingAs($wakasek)->patch(route('one-unit-data.plans.review', $plan->id), [
            'wakasek_status' => 'approved',
            'wakasek_notes' => 'Disetujui',
        ])->assertRedirect();

        $this->assertEquals('approved', $plan->fresh()->wakasek_status);

        // Guru bisa menyimpan evaluasi dan support log
        $this->actingAs($teacher)->post(route('one-unit-data.evaluations.store'), [
            'student_id' => $student->id,
            'evaluation_date' => '2026-12-01',
            'subject_area' => 'Matematika',
            'teacher_notes' => 'Progres baik',
        ])->assertRedirect();

        $this->actingAs($teacher)->post(route('one-unit-data.support-logs.store'), [
            'student_id' => $student->id,
            'observed_at' => '2026-12-01',
            'focus_area' => 'Konsentrasi',
            'observation_notes' => 'Fokus meningkat',
            'mood_score' => 4,
        ])->assertRedirect();
    }
}
