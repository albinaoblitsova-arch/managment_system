<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

class SanctumTokenAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $bearerToken = $request->bearerToken();

        if ($bearerToken === null) {
            return $next($request);
        }

        $accessToken = PersonalAccessToken::findToken($bearerToken);

        if ($accessToken === null) {
            return $this->unauthorized();
        }

        if ($accessToken->expires_at !== null && $accessToken->expires_at->isPast()) {
            return $this->unauthorized();
        }

        $user = $accessToken->tokenable;

        if ($user === null || $user->deactivated_at !== null) {
            return $this->unauthorized();
        }

        $accessToken->forceFill(['last_used_at' => now()])->saveQuietly();

        $userWithToken = $user->withAccessToken($accessToken);
        Auth::setUser($userWithToken);
        $request->setUserResolver(fn () => $userWithToken);

        return $next($request);
    }

    private function unauthorized(): Response
    {
        return response()->json(['message' => 'Unauthenticated.'], 401);
    }
}
