<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations;

use App\Enums\TaskStatus;
use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use App\Models\User;
use Carbon\Carbon;
use Exception;
use Illuminate\Support\Facades\Auth;
use Illuminate\Testing\TestResponse;
use Mockery;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;
use Tests\Traits\MockAuthProviderTrait;
use Tests\Unit\GraphQL\Mutations\Services\FolderTestService;
use Tests\Unit\GraphQL\Mutations\Services\ProjectTestService;
use Tests\Unit\GraphQL\Mutations\Services\TaskTestService;

use function config;

class GoogleSSOAuthMutationTest extends TestCase
{
    use MockAuthProviderTrait;

    private TaskTestService $taskTestService;
    private FolderTestService $folderTestService;
    private ProjectTestService $projectTestService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->taskTestService = app(TaskTestService::class);
        $this->folderTestService = app(FolderTestService::class);
        $this->projectTestService = app(ProjectTestService::class);
    }

    public function testGoogleSSOAuthMutation()
    {
        $testCode = 'test_code';
        $this->setupMockAuthProvider($testCode, 'test@example.com');

        $this->assertFalse(Auth::check());
        $response = $this->loginUser($testCode);

        $response->assertStatus(200)
            ->assertJson([
                'data' => [
                    'googleSSOAuth' => [
                        'name' => 'Test User',
                        'email' => 'test@example.com',
                    ],
                ],
            ])
            ->assertHeader('set-cookie')
            ->assertCookie(config('session.cookie'));

        $this->assertDatabaseHas('users', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'google_id' => '123456',
            'google_token' => 'test_token',
        ]);

        // Check that the user is authenticated after the Google SSO authentication
        $this->assertTrue(Auth::check());

        /** @var User $user */
        $user = Auth::user();
        $this->assertEquals('Test User', $user->name);
        $this->assertEquals('test@example.com', $user->email);
        $this->assertEquals('123456', $user->google_id);
        $this->assertEquals('test_token', $user->google_token);
    }

    #[DataProvider('specialUserProjectAccessDataprovider')]
    public function testSpecialUserProjectAccess(string $email, string $visibleProjectName, string $hiddenProjectName): void
    {
        $projectsSpace = Space::factory()->create(['name' => 'Projects', 'is_private' => false]);
        $otherPrivateSpace = Space::factory()->create(['name' => 'Other Private Space', 'is_private' => true]);
        $publicSpace = Space::factory()->create(['name' => 'Public Space', 'is_private' => false]);

        $pandaProjectsFolder = Folder::factory()->create(['name' => 'Panda Folder', 'space_id' => $projectsSpace->id]);
        $otherProjectsFolder = Folder::factory()->create(['name' => 'Other Folder', 'space_id' => $projectsSpace->id]);

        $pandaProject = Project::factory()->create([
            'name' => $visibleProjectName,
            'space_id' => $projectsSpace->id,
            'folder_id' => $pandaProjectsFolder->id,
            'is_private' => true,
        ]);
        $hiddenPandaProject = Project::factory()->create([
            'name' => $hiddenProjectName,
            'space_id' => $otherPrivateSpace->id,
            'is_private' => true,
        ]);
        $publicProject = Project::factory()->create([
            'name' => 'Public Mc Public',
            'space_id' => $publicSpace->id,
            'is_private' => false,
        ]);

        $testCode = 'test_code';
        $this->setupMockAuthProvider($testCode, $email);
        $this->loginUser($testCode)->assertStatus(200);

        $response = $this->postJson('/graphql', $this->projectTestService->makeProjectsQueryParameters(5));
        $projects = $response->json()['data']['projects'];
        $this->assertEquals(1, $projects['paginatorInfo']['total']);
        $this->assertEquals((string)$pandaProject->id, $projects['data'][0]['id']);

        $response = $this->postJson('/graphql', $this->folderTestService->makeFoldersQueryParameters(5));
        $folders = $response->json()['data']['folders'];
        $this->assertEquals(1, $folders['paginatorInfo']['total']);
        $this->assertEquals((string)$pandaProjectsFolder->id, $folders['data'][0]['id']);

        $checkTaskCreation = function (Project $project, bool $isAllowed): void {
            $taskData = [
                'name' => 'Panda Task',
                'description' => 'Panda Description',
                'status' => TaskStatus::ToDo->value,
                'project_id' => (string)$project->id,
                'due_date' => '2023-12-31',
                'start_date' => '2023-01-01',
                'estimate' => 8,
                'is_bug_on_prod' => false,
            ];

            $response = $this->postJson('/graphql', $this->taskTestService->makeCreateTaskParameters($taskData, false));
            if ($isAllowed) {
                $response->assertStatus(200)->assertJsonStructure(['data' => ['createTask']]);
            } else {
                $this->checkFieldValidationError($response, 'input.project_id');
            }
        };

        $checkProjectCreation = function (Folder $folder, bool $isAllowed): void {
            $projectData = [
                'folder_id' => (string)$folder->id,
                'name' => 'Test Project',
                'is_archived' => false,
                'is_private' => false,
            ];

            $response = $this->postJson('/graphql', $this->projectTestService->makeCreateProjectParameters($projectData));
            if ($isAllowed) {
                $response->assertStatus(200);
            } else {
                $this->checkFieldValidationError($response, 'input.folder_id');
            }
        };

        $checkTaskCreation($pandaProject, true);
        $checkTaskCreation($hiddenPandaProject, false);
        $checkTaskCreation($publicProject, false);
        $checkProjectCreation($pandaProjectsFolder, true);
        $checkProjectCreation($otherProjectsFolder, false);
    }

    public static function specialUserProjectAccessDataprovider()
    {
        return [
            'melonpanda_main' => ['melonpanda@feip.co', 'MLN - Panda', 'MLN - Hidden Panda'],
            'melonpanda_evgeniy' => ['melonpanda-evgeniy@feip.co', 'MLN - Panda', 'MLN - Hidden Panda'],
            'mhln_main' => ['mhln@feip.co', 'GM - Project', 'GM - Hidden Project'],
            'zgrd' => ['zgrd@feip.co', 'ZGRD - IS', 'ZGRD - Hidden Project'],
        ];
    }

    public function testUserIsLoggedOutWhenGoogleTokenGetsInvalidated()
    {
        $testCode = 'test_code';
        $mockProvider = $this->setupMockAuthProvider($testCode, 'test@example.com');
        $this->loginUser($testCode);
        $this->assertTrue(Auth::check());

        $mockToken = Mockery::mock('Laravel\Socialite\Two\Token');
        $mockToken->token = 'new_token';
        $mockToken->refreshToken = 'refresh_token';

        $mockProvider->shouldReceive('userFromToken')->andThrow(new Exception('Token has expired'));
        $mockProvider->shouldReceive('refreshToken')->once()->andReturn($mockToken);

        $this->postJson('/graphql', $this->taskTestService->makeQueryParameters(1))->assertStatus(200);
        $this->assertTrue(Auth::check());

        Carbon::setTestNow(Carbon::now()->addMinutes(10));
        $this->postJson('/graphql', $this->taskTestService->makeQueryParameters(1))->assertStatus(200);
        $this->assertTrue(Auth::check());

        $mockProvider->shouldReceive('refreshToken')->andThrow(new Exception('Token has expired'));
        Carbon::setTestNow(Carbon::now()->addMinutes(20));
        $this->postJson('/graphql', $this->taskTestService->makeQueryParameters(1))->assertStatus(401);
        $this->assertFalse(Auth::check());
    }

    private function loginUser(string $testCode): TestResponse
    {
        return $this->postJson('/graphql/guest', [
            'query' => '
                mutation($code: String!) {
                    googleSSOAuth(code: $code) {
                        id
                        name
                        email
                    }
                }
            ',
            'variables' => [
                'code' => $testCode,
            ],
        ]);
    }
}
