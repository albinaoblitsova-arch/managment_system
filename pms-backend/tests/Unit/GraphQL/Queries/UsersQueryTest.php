<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Queries;

use App\Enums\GuildPermissionType;
use App\GraphQL\Users\Common\GuildType;
use App\Models\Guild;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;
use Tests\Unit\GraphQL\Queries\Services\UserTestService;

class UsersQueryTest extends TestCase
{
    private UserTestService $userTestService;
    private GuildType $guildType;

    protected function setUp(): void
    {
        parent::setUp();
        $this->userTestService = app(UserTestService::class);
        $this->guildType = new GuildType();
    }

    public function testUsersQuery()
    {
        $this->clearUserTable();

        User::factory()->count(5)->create();

        $parameters = $this->userTestService->makeUsersQueryParameters();

        $this->postJson('/graphql', $parameters)->assertStatus(401);

        $this->authenticate();
        $response = $this->postJson('/graphql', $parameters);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'users' => [
                        'data' => [
                            '*' => [
                                'id',
                                'name',
                                'email',
                                'guild' => [
                                    'id',
                                    'name',
                                ],
                            ],
                        ],
                        'paginatorInfo' => [
                            'total',
                            'currentPage',
                        ],
                    ],
                ],
            ]);

        $this->assertCount(3, $response->json('data.users.data'));
        $this->assertEquals(5 + 1, $response->json('data.users.paginatorInfo.total'));
        $this->assertEquals(1, $response->json('data.users.paginatorInfo.currentPage'));
    }

    #[DataProvider('unrestrictedGuildProvider')]
    public function testUnrestrictedGuildsReceiveExtendedPermissions(string $guildName): void
    {
        $this->assertSame(
            [
                GuildPermissionType::LOG_TIME_IN_DISTANT_PAST_FOR_ALL->value,
                GuildPermissionType::LOG_TIME_IN_PRESENT_FOR_ALL->value,
            ],
            $this->resolvePermissions($guildName),
        );
    }

    public static function unrestrictedGuildProvider(): array
    {
        return [
            ['Project Managers'],
            ['Digital Project Managers'],
            ['Top Managers'],
            ['Business Development Managers'],
            ['Support Managers'],
        ];
    }

    public function testOtherGuildsReceiveNoPermissions(): void
    {
        $this->assertSame([], $this->resolvePermissions('Some Random Guild'));
    }

    private function resolvePermissions(string $guildName): array
    {
        $fields = $this->guildType->fields();
        /** @var callable $resolver */
        $resolver = $fields['permissions']['resolve'];

        $guild = Guild::factory()->create(
            ['name' => $guildName]
        );

        return $resolver($guild);
    }

    private function clearUserTable(): void
    {
        DB::table('users')->truncate();
    }
}
