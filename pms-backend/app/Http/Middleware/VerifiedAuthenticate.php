<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;
use App\Providers\AppGoogleProvider;
use Carbon\Carbon;
use Closure;
use Illuminate\Auth\Middleware\Authenticate;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class VerifiedAuthenticate extends Authenticate
{
    public function handle($request, Closure $next, ...$guards)
    {
        if ($this->shouldSkipAuthentication($request)) {
            return $next($request);
        }

        $user = $request->user();

        // Skip Google verification if authenticated via Sanctum token
        if ($user?->currentAccessToken() !== null) {
            return $next($request);
        }

        $this->authenticate($request, $guards);
        if (!$this->verifyGoogleToken()) {
            Auth::logout();

            $this->unauthenticated($request, $guards);
        }

        return $next($request);
    }

    private function verifyGoogleToken(): bool
    {
        /** @var User|null $user */
        $user = Auth::user();
        if ($user === null) {
            return false;
        }

        $token = $user->google_token ?? null;
        $hasValidToken = $token !== null;
        if ($hasValidToken && $user->google_token_validated_at->addMinutes(10)->lessThan(Carbon::now())) {
            /** @var AppGoogleProvider $google */
            $google = Socialite::driver('app-google');
            try {
                $google->userFromToken($token);
            } catch (Throwable) {
                try {
                    $newToken = $google->refreshToken($user->google_refresh_token);
                    $user->google_token = $newToken->token;
                    $user->google_refresh_token = $newToken->refreshToken;
                    $user->save();
                } catch (Throwable) {
                    $hasValidToken = false;
                }
            }
        }

        return $hasValidToken;
    }

    private function shouldSkipAuthentication($request): bool
    {
        if (config('graphiql.enabled') === true) {
            $disableIntrospection = config('graphql.security.disable_introspection');
            if (!$disableIntrospection) {
                $query = $request->input('query');
                if ($query !== null && str_contains($query, '__schema')) {
                    return true;
                }
            }

            $authTokenName = config('graphiql.auth_token.name');
            $authTokenValue = config('graphiql.auth_token.value');
            if ($request->headers->get($authTokenName) === $authTokenValue) {
                return true;
            }
        }

        return false;
    }
}
