<?php

namespace Database\Seeders;

use App\Models\Setting;
use App\Services\SettingService;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settingService = new SettingService();
        $definitions = $settingService->getDefaultDefinitions();

        foreach ($definitions as $key => $def) {
            $value = Setting::formatValueForStorage($def['default'], $def['type']);

            Setting::firstOrCreate(
                ['key' => $key],
                [
                    'group' => $def['group'],
                    'value' => $value,
                    'type' => $def['type'],
                ]
            );
        }

        $settingService->clearCache();
    }
}
