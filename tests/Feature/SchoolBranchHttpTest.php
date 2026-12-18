<?php

namespace Tests\Feature;

use App\Models\SchoolBranch;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SchoolBranchHttpTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->admin = User::factory()->create();
        $this->admin->givePermissionTo('settings.manage');
    }

    public function test_can_view_branch_settings_page(): void
    {
        $response = $this->actingAs($this->admin)->get(route('settings.branches.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Settings/Branches')
            ->has('branches')
            ->has('structureSettings')
        );
    }

    public function test_can_store_new_branch_and_tutoring_unit(): void
    {
        $response = $this->actingAs($this->admin)->post(route('settings.branches.store'), [
            'name' => 'Cabang Tebet Jakarta',
            'code' => 'TBT-01',
            'type' => 'cabang_sekolah',
            'curriculum_mode' => 'shared_from_center',
            'address' => 'Jl. Tebet Raya No. 45',
            'phone' => '021-87654321',
            'email' => 'tebet@sekolah.sch.id',
            'head_name' => 'Dra. Marlina',
            'is_active' => true,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('school_branches', [
            'code' => 'TBT-01',
            'name' => 'Cabang Tebet Jakarta',
            'type' => 'cabang_sekolah',
        ]);
    }

    public function test_store_validates_unique_code(): void
    {
        SchoolBranch::create([
            'name' => 'Cabang Lama',
            'code' => 'EXIST-01',
            'type' => 'cabang_sekolah',
        ]);

        $response = $this->actingAs($this->admin)->post(route('settings.branches.store'), [
            'name' => 'Cabang Baru Sama Kode',
            'code' => 'exist-01', // should clash with EXIST-01
            'type' => 'cabang_sekolah',
        ]);

        $response->assertSessionHasErrors(['code']);
    }

    public function test_can_update_branch(): void
    {
        $branch = SchoolBranch::create([
            'name' => 'Cabang Depok',
            'code' => 'DPK-01',
            'type' => 'cabang_sekolah',
        ]);

        $response = $this->actingAs($this->admin)->put(route('settings.branches.update', $branch->id), [
            'name' => 'Cabang Margonda Depok',
            'code' => 'DPK-01',
            'type' => 'tempat_les',
            'curriculum_mode' => 'independent',
            'is_active' => true,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('school_branches', [
            'id' => $branch->id,
            'name' => 'Cabang Margonda Depok',
            'type' => 'tempat_les',
        ]);
    }

    public function test_cannot_delete_pusat_branch_via_http(): void
    {
        $pusat = SchoolBranch::where('type', 'pusat')->first();
        $this->assertNotNull($pusat);

        $response = $this->actingAs($this->admin)->delete(route('settings.branches.destroy', $pusat->id));

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $this->assertDatabaseHas('school_branches', ['id' => $pusat->id]);
    }

    public function test_can_update_institution_structure_settings(): void
    {
        $response = $this->actingAs($this->admin)->post(route('settings.branches.structure'), [
            'institution_structure_type' => 'multi_branch',
            'allow_cross_branch_teaching' => true,
            'allow_student_branch_transfer' => true,
            'enable_branch_switcher' => true,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');
    }
}

