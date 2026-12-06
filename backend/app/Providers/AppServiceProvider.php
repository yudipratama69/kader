<?php

namespace App\Providers;

use App\Models\TokenAksesPribadi;
use Illuminate\Support\ServiceProvider;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        Sanctum::ignoreMigrations();
    }

    public function boot(): void
    {
        Sanctum::usePersonalAccessTokenModel(TokenAksesPribadi::class);
    }
}
