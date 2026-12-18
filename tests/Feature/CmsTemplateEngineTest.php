<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CmsTemplateEngineTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
        $this->admin = User::factory()->create();
        $this->admin->assignRole('Superadmin');
        Storage::fake('public');
    }

    public function test_admin_can_download_starter_kit_and_fm27_template_zip(): void
    {
        $starterRes = $this->actingAs($this->admin)->get(route('settings.templates.download', 'starter-kit'));
        $starterRes->assertOk();

        $fm27Res = $this->actingAs($this->admin)->get(route('settings.templates.download', 'fm27'));
        $fm27Res->assertOk();
    }
}
