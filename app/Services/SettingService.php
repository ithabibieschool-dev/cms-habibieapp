<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;

class SettingService
{
    protected const CACHE_KEY = 'system_settings_all';
    protected const CACHE_TTL = 86400; // 24 hours

    /**
     * In-memory per-request memoized settings cache.
     *
     * @var array<string, mixed>|null
     */
    protected ?array $memoizedAll = null;

    /**
     * Get all settings as an associative key-value pair array with casted values.
     *
     * @return array<string, mixed>
     */
    public function all(): array
    {
        if ($this->memoizedAll !== null) {
            return $this->memoizedAll;
        }

        return $this->memoizedAll = Cache::remember(self::CACHE_KEY, self::CACHE_TTL, function () {
            $mapped = Setting::all()->mapWithKeys(function (Setting $setting) {
                return [$setting->key => $setting->cast_value];
            })->toArray();

            unset($mapped['whatsapp_api_token']);

            if (!empty($mapped['school_logo']) && empty($mapped['school_logo_url'])) {
                $logo = (string) $mapped['school_logo'];
                $mapped['school_logo_url'] = (str_starts_with($logo, 'http') || str_starts_with($logo, '/'))
                    ? $logo
                    : '/storage/' . ltrim($logo, '/');
            }

            if (!empty($mapped['school_favicon']) && empty($mapped['school_favicon_url'])) {
                $favicon = (string) $mapped['school_favicon'];
                $mapped['school_favicon_url'] = (str_starts_with($favicon, 'http') || str_starts_with($favicon, '/'))
                    ? $favicon
                    : '/storage/' . ltrim($favicon, '/');
            }

            return $mapped;
        });
    }

    /**
     * Get a specific setting value by key.
     */
    public function get(string $key, mixed $default = null): mixed
    {
        $settings = $this->all();

        return array_key_exists($key, $settings) ? $settings[$key] : $default;
    }

    /**
     * Get all settings grouped by group name.
     *
     * @return array<string, array<string, mixed>>
     */
    public function getAllGrouped(): array
    {
        $settings = Setting::all();
        $grouped = [];

        foreach ($settings as $setting) {
            $grouped[$setting->group][$setting->key] = $setting->cast_value;
        }

        return $grouped;
    }

    /**
     * Set or update a single setting.
     */
    public function set(string $key, mixed $value, string $group = 'general', string $type = 'string'): void
    {
        $formattedValue = Setting::formatValueForStorage($value, $type);

        Setting::updateOrCreate(
            ['key' => $key],
            [
                'group' => $group,
                'value' => $formattedValue,
                'type' => $type,
            ]
        );

        $this->clearCache();
    }

    /**
     * Update multiple settings at once with group and type resolution.
     *
     * @param array<string, mixed> $data
     */
    public function updateMany(array $data): void
    {
        $definitions = $this->getDefaultDefinitions();

        foreach ($data as $key => $value) {
            $definition = $definitions[$key] ?? [
                'group' => 'general',
                'type' => is_bool($value) ? 'boolean' : (is_numeric($value) ? 'integer' : 'string'),
            ];

            $type = $definition['type'];
            $group = $definition['group'];

            $formattedValue = Setting::formatValueForStorage($value, $type);

            Setting::updateOrCreate(
                ['key' => $key],
                [
                    'group' => $group,
                    'value' => $formattedValue,
                    'type' => $type,
                ]
            );
        }

        $this->clearCache();
    }

    /**
     * Clear settings cache.
     */
    public function clearCache(): void
    {
        $this->memoizedAll = null;
        Cache::forget(self::CACHE_KEY);
    }

    /**
     * Default definitions for known settings keys.
     *
     * @return array<string, array{group: string, type: string, default: mixed}>
     */
    public function getDefaultDefinitions(): array
    {
        return [
            // School Identity
            'school_name' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => 'Sekolah Karakter Bangsa',
            ],
            'school_npsn' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => '10203040',
            ],
            'school_address' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => 'Jl. Pendidikan No. 123, Nusantara',
            ],
            'school_phone' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => '(021) 7890123',
            ],
            'school_email' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => 'info@sekolah.sch.id',
            ],
            'school_logo' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => null,
            ],
            'school_favicon' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => null,
            ],
            'app_title' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => 'HS-Apps',
            ],
            'app_header_title' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => null,
            ],
            'app_header_subtitle' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => 'SIS & LMS Terpadu',
            ],
            'ui_theme' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => 'modern',
            ],
            'active_template' => [
                'group' => 'identity',
                'type' => 'string',
                'default' => 'modern',
            ],

            // Attendance Parameters
            'attendance_late_tolerance' => [
                'group' => 'attendance',
                'type' => 'integer',
                'default' => 15, // in minutes
            ],
            'school_start_time' => [
                'group' => 'attendance',
                'type' => 'string',
                'default' => '07:00',
            ],

            // Feature Toggles
            'feature_lms' => [
                'group' => 'features',
                'type' => 'boolean',
                'default' => true,
            ],
            'feature_homeschooling' => [
                'group' => 'features',
                'type' => 'boolean',
                'default' => true,
            ],
            'feature_cbt' => [
                'group' => 'features',
                'type' => 'boolean',
                'default' => false,
            ],
            'registration_enabled' => [
                'group' => 'features',
                'type' => 'boolean',
                'default' => true,
            ],

            // Finance & Revenue Projections
            'finance_due_date_day' => [
                'group' => 'finance',
                'type' => 'integer',
                'default' => 10,
            ],
            'finance_invoice_prefix' => [
                'group' => 'finance',
                'type' => 'string',
                'default' => 'INV/{YEAR}{MONTH}/',
            ],
            'finance_receipt_prefix' => [
                'group' => 'finance',
                'type' => 'string',
                'default' => 'KWT/{YEAR}{MONTH}/',
            ],
            'finance_treasurer_name' => [
                'group' => 'finance',
                'type' => 'string',
                'default' => 'Siti Rahmawati, S.E.',
            ],
            'finance_treasurer_nip' => [
                'group' => 'finance',
                'type' => 'string',
                'default' => '198504122010012003',
            ],
            'finance_payment_instructions' => [
                'group' => 'finance',
                'type' => 'string',
                'default' => "Pembayaran dapat ditransfer melalui:\n- Bank Mandiri: 137-00-1928374-1 a.n. SMK Karakter Bangsa\n- Bank BSI: 712-345-6789 a.n. SMK Karakter Bangsa\nCantumkan nomor invoice atau NIS siswa pada berita transfer.",
            ],
            'finance_receipt_footer' => [
                'group' => 'finance',
                'type' => 'string',
                'default' => 'Kuitansi ini adalah bukti pembayaran yang sah yang dicetak secara digital oleh sistem.',
            ],
            'finance_bos_per_student_year' => [
                'group' => 'finance',
                'type' => 'integer',
                'default' => 1100000,
            ],
            'finance_target_collection_rate' => [
                'group' => 'finance',
                'type' => 'integer',
                'default' => 95,
            ],

            // Academic & Schedule JP Settings
            'jp_duration_minutes' => [
                'group' => 'academic',
                'type' => 'integer',
                'default' => 45,
            ],
            'schedule_start_time' => [
                'group' => 'academic',
                'type' => 'string',
                'default' => '07:00',
            ],
            'schedule_slot_count' => [
                'group' => 'academic',
                'type' => 'integer',
                'default' => 10,
            ],
            'target_jp_per_week' => [
                'group' => 'academic',
                'type' => 'integer',
                'default' => 24,
            ],
        ];
    }

    /**
     * Get normalized JP & schedule slot settings.
     *
     * @return array{jp_duration_minutes: int, schedule_start_time: string, schedule_slot_count: int, target_jp_per_week: int}
     */
    public function getScheduleJpSettings(): array
    {
        $jpDuration = max(15, min(180, (int) $this->get('jp_duration_minutes', 45)));
        $startTime = (string) $this->get('schedule_start_time', '07:00');
        if (!preg_match('/^\d{2}:\d{2}$/', $startTime)) {
            $startTime = '07:00';
        }
        $slotCount = max(1, (int) $this->get('schedule_slot_count', 10));
        $targetJp = max(1, min(60, (int) $this->get('target_jp_per_week', 24)));

        return [
            'jp_duration_minutes' => $jpDuration,
            'schedule_start_time' => $startTime,
            'schedule_slot_count' => $slotCount,
            'target_jp_per_week' => $targetJp,
        ];
    }
}
