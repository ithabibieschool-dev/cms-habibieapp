<?php

namespace Tests\Feature;

use App\Models\Setting;
use App\Models\User;
use App\Services\SchoolPresetService;
use App\Services\SettingService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class BootingOptimizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_school_preset_service_get_terminology_uses_cache_and_avoids_repeated_queries(): void
    {
        /** @var SchoolPresetService $presetService */
        $presetService = app(SchoolPresetService::class);

        // Panggilan awal untuk menghangatkan memoization
        $terminologyFirst = $presetService->getTerminology();
        $this->assertIsArray($terminologyFirst);
        $this->assertEquals('Guru', $terminologyFirst['teacher'] ?? null);

        // Hitung query saat dipanggil berulang kali
        DB::enableQueryLog();
        DB::flushQueryLog();

        $terminologySecond = $presetService->getTerminology();
        $terminologyThird = $presetService->getTerminology();

        $queries = DB::getQueryLog();
        // Harus 0 query karena ter-memoize di memori O(1)
        $this->assertCount(0, $queries, 'getTerminology() tidak boleh mengeksekusi query SQL berulang kali.');
        $this->assertEquals($terminologyFirst, $terminologySecond);
        $this->assertEquals($terminologyFirst, $terminologyThird);
    }

    public function test_updating_terminology_invalidates_cache_immediately(): void
    {
        /** @var SchoolPresetService $presetService */
        $presetService = app(SchoolPresetService::class);

        $presetService->updateCustomTerminology(['teacher' => 'Fasilitator Super']);

        $updated = $presetService->getTerminology();
        $this->assertEquals('Fasilitator Super', $updated['teacher']);

        // Verifikasi terbaca juga oleh HTTP request via middleware
        $user = User::factory()->create();
        $user->assignRole('Admin');

        $response = $this->actingAs($user)->get(route('dashboard'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->where('terminology.teacher', 'Fasilitator Super')
        );
    }

    public function test_system_settings_shared_props_does_not_leak_internal_data_to_frontend(): void
    {
        $settingService = app(SettingService::class);
        $settingService->set('school_name', 'SMK Karakter Bangsa', 'identity', 'string');
        $settingService->set('internal_cron_secret', 'secret_token_12345', 'system', 'string');

        $user = User::factory()->create();
        $user->assignRole('Guru');

        $response = $this->actingAs($user)->get(route('dashboard'));
        $response->assertOk();

        // Pastikan internal_cron_secret tidak terkirim ke shared systemSettings
        $response->assertInertia(fn ($page) => $page
            ->has('systemSettings')
            ->missing('systemSettings.internal_cron_secret')
            ->where('systemSettings.school_name', 'SMK Karakter Bangsa')
        );
    }
}
