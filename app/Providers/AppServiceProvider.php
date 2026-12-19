<?php

namespace App\Providers;

use App\Models\HsCurriculumAssignment;
use App\Models\SubjectTopicModule;
use App\Policies\HsCurriculumPolicy;
use App\Policies\SubjectTopicModulePolicy;
use App\Services\SchoolPresetService;
use App\Services\SettingService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(SettingService::class);
        $this->app->singleton(SchoolPresetService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        // Pengaman performa & integritas: Cegah N+1 Query, silent attribute discard, & missing attributes di non-produksi
        Model::shouldBeStrict(! $this->app->isProduction());

        Gate::policy(HsCurriculumAssignment::class, HsCurriculumPolicy::class);
        Gate::policy(SubjectTopicModule::class, SubjectTopicModulePolicy::class);

        // Global authorization bypass: Superadmin memiliki seluruh hak akses
        Gate::before(function ($user, $ability) {
            return $user->hasRole('Superadmin') ? true : null;
        });
    }
}
