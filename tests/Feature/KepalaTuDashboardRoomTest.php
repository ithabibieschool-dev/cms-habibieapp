<?php

namespace Tests\Feature;

use App\Models\Room;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class KepalaTuDashboardRoomTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_kepala_tu_dashboard_loads_rooms_without_missing_attribute_exception(): void
    {
        Room::create([
            'name' => 'Ruang Melati',
            'code' => 'RM-01',
            'type' => 'kelas_teori',
            'capacity' => 24,
            'is_active' => true,
        ]);

        $user = User::factory()->create();
        $user->assignRole('Kepala TU');

        $response = $this->actingAs($user)->get(route('dashboard'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('activeRole', 'Kepala TU')
            ->has('dashboardData.kepala_tu.trial_class_options.rooms', 1)
            ->where('dashboardData.kepala_tu.trial_class_options.rooms.0.type', 'kelas_teori')
            ->where('dashboardData.kepala_tu.trial_class_options.rooms.0.type_label', 'Ruang Kelas Teori')
        );
    }
}
