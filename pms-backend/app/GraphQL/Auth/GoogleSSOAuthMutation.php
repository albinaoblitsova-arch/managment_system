<?php

declare(strict_types=1);

namespace App\GraphQL\Auth;

use App\Models\Project;
use App\Models\Space;
use App\Models\User;
use Carbon\Carbon;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Ramsey\Uuid\Uuid;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Mutation;

class GoogleSSOAuthMutation extends Mutation
{
    private const ALIEN_EMAIL_TO_SQL_LIKE_MASK = [
        'melonpanda@feip.co' => 'MLN - %',
        'melonpanda-evgeniy@feip.co' => 'MLN - %',
        'mhln@feip.co' => 'GM - %',
        'zgrd@feip.co' => 'ZGRD - %',
    ];

    protected $attributes = [
        'name' => 'googleSSOAuth',
        'description' => 'Authenticates a user via Google SSO',
        'schema' => 'guest',
    ];

    public function type(): Type
    {
        return GraphQL::type('User');
    }

    public function args(): array
    {
        return [
            'code' => [
                'type' => Type::nonNull(Type::string()),
                'description' => 'The authorization code received from Google',
            ],
        ];
    }

    public function resolve($root, $args)
    {
        $origin = request()->header('Origin');

        $redirectUrl = $origin && str_contains($origin, 'localhost')
            ? config('services.google.local_redirect')
            : config('services.google.redirect');

        /** @var \Laravel\Socialite\Two\User $googleUser */
        $googleUser = Socialite::driver('app-google')
            ->with(['redirect_uri' => $redirectUrl])
            ->setCode($args['code'])
            ->user();

        /** @var User|null $user */
        $user = User::query()
            ->orWhere('google_id', $googleUser->id)
            ->orWhere('email', $googleUser->email)
            ->first();

        if ($user === null) {
            $user = new User();
            $user->email = $googleUser->email;
        }
        $user->name = $googleUser->name;
        $user->google_id = $googleUser->id;
        $user->google_token = $googleUser->token;
        $user->google_refresh_token = $googleUser->refreshToken;
        $user->avatar_url = $user->avatar_url ?? $googleUser->getAvatar();
        $user->google_token_validated_at = Carbon::now();
        $user->google_token_expires_at = Carbon::now()->addSeconds($googleUser->expiresIn);
        $user->is_alien = false;
        $user->deactivated_at = null;
        $user->is_team_lead = false;
        $user->personal_access_token = $user->personal_access_token ?? Uuid::uuid4()->toString();
        $user->full_time_equivalent = 1.0;
        $user->is_eligible_for_vacation = true;
        $user->is_production_worker = true;

        $user->save();

        $this->onboardUser($user);

        Auth::login($user);

        return $user;
    }

    private function onboardUser(User $user): void
    {
        $alienMask = self::ALIEN_EMAIL_TO_SQL_LIKE_MASK[$user->email] ?? null;
        if ($alienMask !== null) {
            $user->is_alien = true;
            $user->personal_access_token = null;
            $user->save();

            $projectsSpace = Space::query()
                ->withoutGlobalScope('spaceAccessible')
                ->where('name', 'Projects')
                ->first();

            if ($projectsSpace !== null) {
                $projects = Project::query()
                    ->withoutGlobalScope('projectAccessible')
                    ->where('space_id', $projectsSpace->id)
                    ->where('name', 'ilike', $alienMask)
                    ->get();

                foreach ($projects as $project) {
                    $project->members()->syncWithoutDetaching([$user->id]);
                }
            }
        }
    }
}
