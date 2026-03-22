<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Spaces;

use App\Models\Space;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\SpaceTestService;

class UpdateSpaceMutationTest extends TestCase
{
    public function testUpdateSpace()
    {
        /** @var SpaceTestService $service */
        $service = app(SpaceTestService::class);

        $privateSpace = Space::factory()->create(['is_private' => true]);
        $publicSpace = Space::factory()->create(['is_private' => false]);
        $updateData = [
            'name' => 'Updated Space Name',
        ];

        $this->postJson('/graphql', $service->makeUpdateSpaceParameters($privateSpace->id, $updateData))->assertStatus(401);
        $this->authenticate();

        $response = $this->postJson('/graphql', $service->makeUpdateSpaceParameters($privateSpace->id, $updateData));
        $this->checkFieldValidationError($response, 'id');

        $response = $this->postJson('/graphql', $service->makeUpdateSpaceParameters($publicSpace->id, $updateData));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);

        // $response->assertStatus(200)->assertJson(['data' => ['updateSpace' => array_merge(['id' => (string)$space->id], $updateData)]]);
        // $this->assertDatabaseHas('spaces', array_merge(['id' => $space->id], $updateData));
    }

    public function testUpdateNonExistentSpace()
    {
        /** @var SpaceTestService $service */
        $service = app(SpaceTestService::class);

        $this->authenticate();
        $response = $this->postJson('/graphql', $service->makeUpdateSpaceParameters('999', ['name' => 'Updated Space Name']));

        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    public function testUnauthenticatedUserCannotUpdateSpace()
    {
        /** @var SpaceTestService $service */
        $service = app(SpaceTestService::class);

        $privateSpace = Space::factory()->create(['is_private' => true]);
        $updateData = [
            'name' => 'Updated Space Name',
        ];

        $response = $this->postJson('/graphql', $service->makeUpdateSpaceParameters($privateSpace->id, $updateData));

        $response->assertJson(['message' => 'Unauthenticated.']);
        $this->assertNull($response->json('data.createSpace'));
    }
}
