<?php

declare(strict_types=1);

namespace App\Providers;

use App\GraphQL\Tasks\Common\TaskService;
use App\Models\Settings;
use App\Services\SpecialTaskService;
use App\Services\VacationTaskConstraints\VacationTaskConstraintsService;
use Carbon\Carbon;
use DateTimeZone;
use Feip\DBAL\Database;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Laravel\Socialite\Contracts\Factory as SocialiteFactory;
use Laravel\Socialite\SocialiteManager;

use function config;

class AppServiceProvider extends ServiceProvider
{
    /** Register any application services. */
    public function register(): void {}

    /** Bootstrap any application services. */
    public function boot(): void
    {
        /** @var SocialiteManager $socialite */
        $socialite = $this->app->make(SocialiteFactory::class);
        $socialite->extend('app-google', function () use ($socialite) {
            $config = config('services.google');
            return $socialite->buildProvider(AppGoogleProvider::class, $config);
        });

        $this->app->singleton(Database::class, function () {
            return new Database(DB::connection()->getPdo(), '', Carbon::class, Carbon::class, new DateTimeZone(config('app.timezone')));
        });

        $this->app->singleton(Settings::class, function () {
            return Settings::first();
        });

        $this->app->singleton(TaskService::class);
        $this->app->singleton(SpecialTaskService::class);
        $this->app->singleton(VacationTaskConstraintsService::class);
    }
}
