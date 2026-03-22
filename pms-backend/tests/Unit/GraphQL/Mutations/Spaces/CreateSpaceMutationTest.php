<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Spaces;

use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\SpaceTestService;

class CreateSpaceMutationTest extends TestCase
{
    public function testCreateSpaceMutation()
    {
        /** @var SpaceTestService $service */
        $service = app(SpaceTestService::class);

        $spaceData = [
            'name' => 'Test Space',
            'is_private' => false,
            'is_archived' => false,
        ];

        $this->postJson('/graphql', $service->makeCreateSpaceParameters($spaceData))->assertStatus(401);

        $this->authenticate();
        $response = $this->postJson('/graphql', $service->makeCreateSpaceParameters($spaceData));

        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);
        // $response->assertStatus(200)->assertJson(['data' => ['createSpace' => $spaceData]]);
        // $this->assertDatabaseHas('spaces', $spaceData);
    }

    public function testUnauthenticatedUserCannotCreateSpace()
    {
        /** @var SpaceTestService $service */
        $service = app(SpaceTestService::class);

        $spaceData = [
            'name' => 'Test Space',
            'is_private' => true,
            'is_archived' => false,
        ];

        $response = $this->postJson('/graphql', $service->makeCreateSpaceParameters($spaceData));

        $response->assertJson(['message' => 'Unauthenticated.']);
        $this->assertNull($response->json('data.createSpace'));
    }
}
