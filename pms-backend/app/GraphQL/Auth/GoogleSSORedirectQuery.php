<?php

declare(strict_types=1);

namespace App\GraphQL\Auth;

use GraphQL\Type\Definition\Type;
use Laravel\Socialite\Facades\Socialite;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Query;

class GoogleSSORedirectQuery extends Query
{
    protected $attributes = [
        'name' => 'googleSSORedirect',
        'description' => 'Generates a redirect URL for Google SSO authentication',
        'schema' => 'guest',
    ];

    public function type(): Type
    {
        return GraphQL::type('RedirectUrl');
    }

    public function args(): array
    {
        return [];
    }

    public function resolve($root, $args)
    {
        $origin = request()->header('Origin');

        $redirectUrl = $origin && str_contains($origin, 'localhost')
            ? config('services.google.local_redirect')
            : config('services.google.redirect');

        $redirectUrl = Socialite::driver('app-google')
            ->with([
                'redirect_uri' => $redirectUrl,
                'access_type' => 'offline',
                'prompt' => 'consent',
            ])
            ->redirect()
            ->getTargetUrl();

        return [
            'redirect_url' => $redirectUrl,
        ];
    }
}
