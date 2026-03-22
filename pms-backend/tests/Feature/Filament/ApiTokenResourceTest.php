<?php

declare(strict_types=1);

namespace Tests\Feature\Filament;

use App\Enums\UserSpecialRoleEnum;
use App\Filament\Resources\ApiTokenResource;
use App\Models\User;
use App\Models\UserSpecialRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\PersonalAccessToken;
use Livewire\Livewire;
use Spatie\Activitylog\Models\Activity;
use Tests\TestCase;

class ApiTokenResourceTest extends TestCase
{
    use RefreshDatabase;

    private User $cLevelUser;
    private User $regularUser;

    protected function setUp(): void
    {
        parent::setUp();

        $this->cLevelUser = User::factory()->create();
        $this->makeCLevel($this->cLevelUser);

        $this->regularUser = User::factory()->create();
    }

    public function testCLevelCanAccessApiTokensPage(): void
    {
        $this->actingAs($this->cLevelUser);

        $response = $this->get(ApiTokenResource::getUrl('index'));

        $response->assertSuccessful();
    }

    public function testRegularUserCannotAccessApiTokensPage(): void
    {
        $this->actingAs($this->regularUser);

        $response = $this->get(ApiTokenResource::getUrl('index'));

        $response->assertForbidden();
    }

    public function testCLevelCanCreateTokenForSelf(): void
    {
        $this->actingAs($this->cLevelUser);

        Livewire::test(ApiTokenResource\Pages\CreateApiToken::class)
            ->fillForm([
                'user_id' => $this->cLevelUser->id,
                'name' => 'Test Token',
                'abilities' => 'read',
                'expires_at' => null,
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_type' => User::class,
            'tokenable_id' => $this->cLevelUser->id,
            'name' => 'Test Token',
        ]);
    }

    public function testCLevelCanCreateTokenForAnotherActiveUser(): void
    {
        $this->actingAs($this->cLevelUser);

        Livewire::test(ApiTokenResource\Pages\CreateApiToken::class)
            ->fillForm([
                'user_id' => $this->regularUser->id,
                'name' => 'Integration Token',
                'abilities' => 'write',
                'expires_at' => null,
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_type' => User::class,
            'tokenable_id' => $this->regularUser->id,
            'name' => 'Integration Token',
        ]);
    }

    public function testCLevelCannotCreateTokenForDeactivatedUser(): void
    {
        $deactivatedUser = User::factory()->create(['deactivated_at' => now()]);

        $this->actingAs($this->cLevelUser);

        Livewire::test(ApiTokenResource\Pages\CreateApiToken::class)
            ->fillForm([
                'user_id' => $deactivatedUser->id,
                'name' => 'Token',
                'abilities' => 'read',
            ])
            ->call('create')
            ->assertHasFormErrors(['user_id']);
    }

    public function testCLevelCanDeleteToken(): void
    {
        $token = $this->regularUser->createToken('Delete Me', ['read']);

        $this->actingAs($this->cLevelUser);

        Livewire::test(ApiTokenResource\Pages\ListApiTokens::class)
            ->callTableAction('delete', $token->accessToken->id);

        $this->assertDatabaseMissing('personal_access_tokens', [
            'id' => $token->accessToken->id,
        ]);
    }

    public function testDeletedTokenNoLongerWorks(): void
    {
        $token = $this->regularUser->createToken('To Delete', ['read']);
        $plainTextToken = $token->plainTextToken;

        PersonalAccessToken::find($token->accessToken->id)->delete();

        $foundToken = PersonalAccessToken::findToken($plainTextToken);
        $this->assertNull($foundToken);
    }

    public function testApiTokensListShowsLastUsedAt(): void
    {
        $token = $this->regularUser->createToken('Test Token', ['read']);
        $token->accessToken->forceFill(['last_used_at' => now()])->save();

        $this->actingAs($this->cLevelUser);

        $response = $this->get(ApiTokenResource::getUrl('index'));

        $response->assertSuccessful();
        $response->assertSee('Test Token');
    }

    public function testCanSelectTokenExpiration(): void
    {
        $this->actingAs($this->cLevelUser);

        $expiresAt = now()->addDays(30);

        Livewire::test(ApiTokenResource\Pages\CreateApiToken::class)
            ->fillForm([
                'user_id' => $this->regularUser->id,
                'name' => 'Expiring Token',
                'abilities' => 'read',
                'expires_at' => '30_days',
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $token = PersonalAccessToken::query()
            ->where('name', 'Expiring Token')
            ->first();

        $this->assertNotNull($token);
        $this->assertNotNull($token->expires_at);
        $this->assertTrue($token->expires_at->isSameDay($expiresAt));
    }

    public function testTokenWithReadAbilityIsCreatedCorrectly(): void
    {
        $this->actingAs($this->cLevelUser);

        Livewire::test(ApiTokenResource\Pages\CreateApiToken::class)
            ->fillForm([
                'user_id' => $this->regularUser->id,
                'name' => 'Read Only Token',
                'abilities' => 'read',
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $token = PersonalAccessToken::query()
            ->where('name', 'Read Only Token')
            ->first();

        $this->assertNotNull($token);
        $this->assertEquals(['read'], $token->abilities);
    }

    public function testTokenWithWriteAbilityIsCreatedCorrectly(): void
    {
        $this->actingAs($this->cLevelUser);

        Livewire::test(ApiTokenResource\Pages\CreateApiToken::class)
            ->fillForm([
                'user_id' => $this->regularUser->id,
                'name' => 'Full Access Token',
                'abilities' => 'write',
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $token = PersonalAccessToken::query()
            ->where('name', 'Full Access Token')
            ->first();

        $this->assertNotNull($token);
        $this->assertEquals(['read', 'write'], $token->abilities);
    }

    public function testTokenCreationIsLoggedInActivityLog(): void
    {
        $this->actingAs($this->cLevelUser);

        Livewire::test(ApiTokenResource\Pages\CreateApiToken::class)
            ->fillForm([
                'user_id' => $this->regularUser->id,
                'name' => 'Logged Token',
                'abilities' => 'read',
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $activity = Activity::query()
            ->where('description', 'Created API token')
            ->where('causer_id', $this->cLevelUser->id)
            ->latest()
            ->first();

        $this->assertNotNull($activity);
        $this->assertEquals('created', $activity->event);
        $this->assertEquals('Logged Token', $activity->properties['token_name']);
        $this->assertEquals($this->regularUser->name, $activity->properties['for_user']);
        $this->assertEquals($this->regularUser->id, $activity->properties['for_user_id']);
        $this->assertEquals(['read'], $activity->properties['abilities']);
    }

    public function testTokenDeletionIsLoggedInActivityLog(): void
    {
        $token = $this->regularUser->createToken('Token To Delete', ['read', 'write']);
        $tokenId = $token->accessToken->id;

        $this->actingAs($this->cLevelUser);

        Livewire::test(ApiTokenResource\Pages\ListApiTokens::class)
            ->callTableAction('delete', $tokenId);

        $activity = Activity::query()
            ->where('description', 'Deleted API token')
            ->where('causer_id', $this->cLevelUser->id)
            ->latest()
            ->first();

        $this->assertNotNull($activity);
        $this->assertEquals('deleted', $activity->event);
        $this->assertEquals($tokenId, $activity->properties['token_id']);
        $this->assertEquals('Token To Delete', $activity->properties['token_name']);
        $this->assertEquals($this->regularUser->name, $activity->properties['for_user']);
        $this->assertEquals($this->regularUser->id, $activity->properties['for_user_id']);
        $this->assertEquals(['read', 'write'], $activity->properties['abilities']);
    }

    private function makeCLevel(User $user): void
    {
        $role = new UserSpecialRole();
        $role->user_id = $user->id;
        $role->role = UserSpecialRoleEnum::C_LEVEL;
        $role->save();

        $user->load('specialRoles');
    }
}
