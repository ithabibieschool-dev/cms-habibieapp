<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Employee;
use App\Models\GradeLevel;
use App\Models\LearningLkpd;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\SubjectTopic;
use App\Models\SubjectTopicModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class LearningLkpdTest extends TestCase
{
    use RefreshDatabase;

    private User $teacherOne;
    private User $teacherTwo;
    private Employee $empOne;
    private Employee $empTwo;
    private Subject $subject;
    private SubjectTopic $topic;
    private SubjectTopicModule $module;
    private Schedule $scheduleOne;

    protected function setUp(): void
    {
        parent::setUp();

        $viewPerm = Permission::firstOrCreate(['name' => 'lms.materials.view']);
        $managePerm = Permission::firstOrCreate(['name' => 'lms.materials.manage']);
        $guruRole = Role::firstOrCreate(['name' => 'Guru']);
        $guruRole->givePermissionTo([$viewPerm, $managePerm]);

        $this->teacherOne = User::factory()->create(['name' => 'Guru Satu']);
        $this->teacherOne->assignRole($guruRole);
        $this->empOne = Employee::create([
            'user_id' => $this->teacherOne->id,
            'name' => 'Guru Satu, S.Pd',
            'type' => 'guru',
            'employment_status' => 'tetap',
        ]);

        $this->teacherTwo = User::factory()->create(['name' => 'Guru Dua']);
        $this->teacherTwo->assignRole($guruRole);
        $this->empTwo = Employee::create([
            'user_id' => $this->teacherTwo->id,
            'name' => 'Guru Dua, S.Pd',
            'type' => 'guru',
            'employment_status' => 'tetap',
        ]);

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'start_date' => '2026-07-01',
            'end_date' => '2027-06-30',
            'is_active' => true,
        ]);

        $gradeLevel = GradeLevel::create([
            'name' => 'Kelas 4',
            'level_number' => 4,
        ]);

        $class = SchoolClass::create([
            'academic_year_id' => $year->id,
            'grade_level_id' => $gradeLevel->id,
            'name' => 'Kelas 4A',
            'capacity' => 25,
        ]);

        $this->subject = Subject::create([
            'name' => 'Matematika',
            'code' => 'MTK',
            'is_active' => true,
        ]);

        $this->topic = SubjectTopic::create([
            'subject_id' => $this->subject->id,
            'name' => 'Pecahan Senilai',
            'code' => 'TOP-01',
            'order' => 1,
            'is_active' => true,
        ]);

        $this->module = SubjectTopicModule::create([
            'subject_topic_id' => $this->topic->id,
            'name' => 'Modul 1: Pengenalan Pecahan',
            'code' => 'MOD-01',
            'order' => 1,
            'is_active' => true,
        ]);

        $this->scheduleOne = Schedule::create([
            'academic_year_id' => $year->id,
            'school_class_id' => $class->id,
            'subject_id' => $this->subject->id,
            'employee_id' => $this->empOne->id,
            'day_of_week' => 'senin',
            'start_time' => '08:00:00',
            'end_time' => '09:30:00',
            'is_active' => true,
        ]);
    }

    public function test_teacher_can_upload_view_print_update_and_delete_lkpd(): void
    {
        Storage::fake('public');

        $pdfFile = UploadedFile::fake()->create('lkpd-pecahan.pdf', 200, 'application/pdf');

        $storeRes = $this->actingAs($this->teacherOne)->post(route('learning-materials.lkpd.store'), [
            'subject_id' => $this->subject->id,
            'subject_topic_id' => $this->topic->id,
            'subject_topic_module_id' => $this->module->id,
            'teaching_schedule_id' => $this->scheduleOne->id,
            'lesson_date' => '2026-12-21',
            'title' => 'LKPD Pecahan Pertemuan 1',
            'description' => 'Cetak 20 rangkap sebelum jam ke-1.',
            'file' => $pdfFile,
        ]);

        $storeRes->assertRedirect(route('learning-materials.index', ['tab' => 'lkpd']));
        $storeRes->assertSessionHas('success');

        $lkpd = LearningLkpd::firstOrFail();
        $this->assertEquals($this->empOne->id, $lkpd->employee_id);
        $this->assertEquals($this->module->id, $lkpd->subject_topic_module_id);
        Storage::disk('public')->assertExists($lkpd->file_path);

        // Guru 1 melihat daftar LKPD miliknya
        $indexRes = $this->actingAs($this->teacherOne)
            ->get(route('learning-materials.index', ['tab' => 'lkpd']));
        $indexRes->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('LMS/Material/Index')
            ->where('activeTab', 'lkpd')
            ->has('lkpds.data', 1)
            ->where('lkpds.data.0.title', 'LKPD Pecahan Pertemuan 1')
        );

        // Guru 2 tidak boleh melihat LKPD milik Guru 1 dan tidak boleh print/edit/delete
        $otherIndex = $this->actingAs($this->teacherTwo)
            ->get(route('learning-materials.index', ['tab' => 'lkpd']));
        $otherIndex->assertOk()->assertInertia(fn (Assert $page) => $page
            ->has('lkpds.data', 0)
        );
        $this->actingAs($this->teacherTwo)
            ->get(route('learning-materials.lkpd.print', $lkpd))
            ->assertForbidden();
        $this->actingAs($this->teacherTwo)
            ->delete(route('learning-materials.lkpd.destroy', $lkpd))
            ->assertForbidden();

        // Guru 1 membuka halaman Print -> print_count bertambah
        $printRes = $this->actingAs($this->teacherOne)
            ->get(route('learning-materials.lkpd.print', $lkpd));
        $printRes->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('LMS/Lkpd/Print')
            ->where('lkpd.title', 'LKPD Pecahan Pertemuan 1')
        );
        $this->assertEquals(1, $lkpd->fresh()->print_count);
        $this->assertNotNull($lkpd->fresh()->last_printed_at);

        // Update LKPD
        $updateRes = $this->actingAs($this->teacherOne)->put(route('learning-materials.lkpd.update', $lkpd), [
            'subject_id' => $this->subject->id,
            'subject_topic_id' => $this->topic->id,
            'subject_topic_module_id' => $this->module->id,
            'teaching_schedule_id' => $this->scheduleOne->id,
            'lesson_date' => '2026-12-22',
            'title' => 'LKPD Pecahan Revisi',
        ]);
        $updateRes->assertRedirect(route('learning-materials.index', ['tab' => 'lkpd']));
        $this->assertEquals('LKPD Pecahan Revisi', $lkpd->fresh()->title);

        // Delete LKPD + file fisik terhapus
        $filePath = $lkpd->file_path;
        $deleteRes = $this->actingAs($this->teacherOne)->delete(route('learning-materials.lkpd.destroy', $lkpd));
        $deleteRes->assertRedirect(route('learning-materials.index', ['tab' => 'lkpd']));
        $this->assertDatabaseMissing('learning_lkpds', ['id' => $lkpd->id]);
        Storage::disk('public')->assertMissing($filePath);
    }
}
