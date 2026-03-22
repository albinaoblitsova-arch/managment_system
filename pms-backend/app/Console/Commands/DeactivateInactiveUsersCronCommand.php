<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\User;
use Carbon\Carbon;
use GuzzleHttp\Exception\ConnectException;
use Illuminate\Console\Command;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\Token;
use Throwable;

class DeactivateInactiveUsersCronCommand extends Command
{
    protected $signature = 'app:cron:deactivate_inactive_users';
    protected $description = 'Deactivate users for whom it is impossible to obtain a new token';

    public function handle(): void
    {
        $users = User::query()
            ->whereNull('deactivated_at')
            ->where('google_token_expires_at', '<', Carbon::now())
            ->get();

        $userIds = [];
        foreach ($users as $user) {
            if (!$this->canObtainNewToken($user)) {
                $userIds[] = $user->id;
            }
        }

        User::query()
            ->whereIn('id', $userIds)
            ->update([
                'deactivated_at' => Carbon::now(),
            ]);
    }

    private function canObtainNewToken(User $user): bool
    {
        try {
            /** @var Token $newToken */
            $newToken = Socialite::driver('app-google')->refreshToken($user->google_refresh_token);
            return $newToken->refreshToken !== '';
        } catch (Throwable $exception) {
            return $exception instanceof ConnectException;
        }
    }
}
