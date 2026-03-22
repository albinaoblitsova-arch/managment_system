<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class GoogleAuthController extends Controller
{
    private const CALLBACK_PATH = '/admin/auth/callback';

    public function redirect(): RedirectResponse
    {
        return Socialite::driver('app-google')
            ->with(['redirect_uri' => $this->getCallbackUrl()])
            ->redirect();
    }

    public function callback(): RedirectResponse
    {
        try {
            /** @var \Laravel\Socialite\Two\User $googleUser */
            $googleUser = Socialite::driver('app-google')
                ->with(['redirect_uri' => $this->getCallbackUrl()])
                ->user();
        } catch (Throwable $e) {
            return redirect('/admin/login')->with('error', 'Google authentication failed.');
        }

        /** @var User|null $user */
        $user = User::query()
            ->where('google_id', $googleUser->id)
            ->orWhere('email', $googleUser->email)
            ->first();

        if ($user === null) {
            return redirect('/admin/login')->with('error', 'User not found. Please login via the main application first.');
        }

        if ($user->deactivated_at !== null) {
            return redirect('/admin/login')->with('error', 'Your account has been deactivated.');
        }

        if (!$user->isCLevel()) {
            return redirect('/admin/login')->with('error', 'Access denied. Only C-Level users can access the admin panel.');
        }

        $user->google_token = $googleUser->token;
        $user->google_refresh_token = $googleUser->refreshToken ?? $user->google_refresh_token;
        $user->google_token_validated_at = Carbon::now();
        $user->google_token_expires_at = Carbon::now()->addSeconds($googleUser->expiresIn ?? 3600);
        $user->save();

        Auth::login($user);

        return redirect('/admin');
    }

    private function getCallbackUrl(): string
    {
        return url(self::CALLBACK_PATH);
    }
}
