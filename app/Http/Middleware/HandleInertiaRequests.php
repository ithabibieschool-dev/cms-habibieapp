<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        if ($user) {
            $user->loadMissing(['roles.permissions', 'permissions']);
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'roles' => $user->getRoleNames()->values()->toArray(),
                    'permissions' => $user->getAllPermissions()->pluck('name')->values()->toArray(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'terminology' => fn () => app(\App\Services\SchoolPresetService::class)->getTerminology(),
            'schoolPreset' => fn () => app(\App\Services\SettingService::class)->get('school_preset', 'reguler_formal'),
            'activeTemplate' => fn () => app(\App\Services\TemplateService::class)->getActiveTemplate(),
            'systemSettings' => function () use ($user) {
                $all = app(\App\Services\SettingService::class)->all();

                $sharedKeys = [
                    'school_name',
                    'school_npsn',
                    'school_address',
                    'school_phone',
                    'school_email',
                    'school_logo',
                    'school_logo_url',
                    'school_favicon',
                    'school_favicon_url',
                    'app_title',
                    'app_header_title',
                    'app_header_subtitle',
                    'ui_theme',
                    'active_template',
                    'school_principal_name',
                    'school_principal_nip',
                    'school_start_time',
                    'attendance_late_tolerance',
                    'feature_lms',
                    'feature_homeschooling',
                    'feature_cbt',
                    'feature_extracurricular',
                    'feature_library',
                    'finance_invoice_prefix',
                    'finance_receipt_prefix',
                    'finance_treasurer_name',
                    'finance_treasurer_nip',
                    'finance_payment_instructions',
                    'finance_receipt_footer',
                ];

                if (! $user) {
                    $cmsKeys = [
                        'cms_headline',
                        'cms_subheadline',
                        'cms_vision',
                        'cms_mission',
                        'cms_featured_programs',
                        'cms_facilities',
                        'cms_testimonials',
                    ];
                    $sharedKeys = array_merge($sharedKeys, $cmsKeys);
                }

                return array_intersect_key($all, array_flip($sharedKeys));
            },
        ];
    }
}
