<?php

declare(strict_types=1);

namespace Tests\Feature\Filament;

use App\Enums\UserSpecialRoleEnum;
use App\Filament\Resources\ApiTokenResource;
use App\Models\User;
use App\Models\UserSpecialRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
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

    public function testDashboardRedirectsToApiTokensForCLevelUser(): void
    {
        $this->actingAs($this->cLevelUser);

        $response = $this->get('/admin');

        $response->assertRedirect(ApiTokenResource::getUrl('index'));
    }

    public function testDashboardReturnsForbiddenForRegularUser(): void
    {
        $this->actingAs($this->regularUser);

        $response = $this->get('/admin');

        $response->assertForbidden();
    }

    public function testDashboardRedirectsToLoginForGuest(): void
    {
        $response = $this->get('/admin');

        $response->assertRedirect('/admin/login');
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
