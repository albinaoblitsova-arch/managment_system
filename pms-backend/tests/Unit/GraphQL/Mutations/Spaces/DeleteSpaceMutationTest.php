<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Spaces;

use App\Models\Space;
use Tests\TestCase;
use Tests\Unit\GraphQL\Mutations\Services\SpaceTestService;

class DeleteSpaceMutationTest extends TestCase
{
    public function testDeleteSpaceMutation()
    {
        /** @var SpaceTestService $service */
        $service = app(SpaceTestService::class);

        $privateSpace = Space::factory()->create(['is_private' => true]);
        $publicSpace = Space::factory()->create(['is_private' => false]);

        $this->postJson('/graphql', $service->makeDeleteSpaceParameters($privateSpace->id))->assertStatus(401);
        $this->authenticate();

        $response = $this->postJson('/graphql', $service->makeDeleteSpaceParameters($privateSpace->id));
        $this->checkFieldValidationError($response, 'id');

        $response = $this->postJson('/graphql', $service->makeDeleteSpaceParameters($publicSpace->id));
        $response->assertStatus(200)->assertJson(['errors' => [['message' => 'Unauthorized.']]]);

        // $response->assertStatus(200)->assertJson(['data' => ['deleteSpace' => true]]);
        // $this->assertDatabaseMissing('spaces', ['id' => $space->id]);
    }

    public function testDeleteNonExistentSpace()
    {
        /** @var SpaceTestService $service */
        $service = app(SpaceTestService::class);

        $this->authenticate();

        $response = $this->postJson('/graphql', $service->makeDeleteSpaceParameters('999'));

        $response->assertStatus(200)->assertJsonStructure(['errors' => ['*' => ['message']]]);
    }

    public function testUnauthenticatedUserCannotDeleteSpace()
    {
        /** @var SpaceTestService $service */
        $service = app(SpaceTestService::class);

        $privateSpace = Space::factory()->create(['is_private' => true]);

        $response = $this->postJson('/graphql', $service->makeDeleteSpaceParameters($privateSpace->id));

        $response->assertJson(['message' => 'Unauthenticated.']);
        $this->assertNull($response->json('data.createSpace'));
    }
}
