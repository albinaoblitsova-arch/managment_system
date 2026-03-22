<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\CreateVacationTask;

use App\Enums\TaskStatus;
use App\Enums\TaskType;
use App\GraphQL\Tasks\Common\TaskService;
use App\GraphQL\Tasks\CreateTask\CreateTaskDTO;
use App\GraphQL\Tasks\Vacations\VacationConstraintsError;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Models\Vacations\VacationLock;
use App\Policies\AppPolicyManager;
use App\Rules\DateScalarRule;
use App\Rules\UserAccessible;
use App\Services\SpecialTaskService;
use App\Services\VacationTaskConstraints\CannotCreateVacationForOtherReasonsError;
use App\Services\VacationTaskConstraints\GuildConflictError;
use App\Services\VacationTaskConstraints\VacationDaysExceededError;
use App\Services\VacationTaskConstraints\VacationRemainingDaysInMonthExceededError;
use App\Services\VacationTaskConstraints\VacationTaskConstraintsService;
use Auth;
use Carbon\Carbon;
use GraphQL;
use GraphQL\Type\Definition\Type;
use Illuminate\Validation\Rules\Enum;
use Rebing\GraphQL\Support\Mutation;

class CreateVacationTaskMutation extends Mutation
{
    protected $attributes = [
        'name' => 'createVacationTaskMutation',
        'description' => 'Creates a vacation task using automation',
    ];

    public function type(): Type
    {
        return GraphQL::type('Task');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => GraphQL::type('CreateVacationTaskInput'),
                'description' => 'Input data to create new vacation',
            ],
        ];
    }

    public function resolve($root, array $args): Task
    {
        VacationLock::acquire();

        $project = Project::getVacationsProject();
        $policyManager = app(AppPolicyManager::class);
        $policyManager->authorize('create', [Task::class, $project]);

        /** @var User $user */
        $user = Auth::user();

        $input = $args['input'];
        $userToCreateVacationFor = isset($input['for_user_id']) ? User::findOrFail((int)$input['for_user_id']) : $user;
        $policyManager->authorize('createVacationFor', [$userToCreateVacationFor]);

        $dto = new CreateTaskDTO(array_merge($input, [
            'project_id' => $project->id,
            'author_id' => $user->id,
            'is_bug_on_prod' => false,
            'type' => TaskType::VACATION,
        ]));

        $startDate = new Carbon($dto->start_date);
        $endDate = new Carbon($dto->due_date);
        try {
            app(VacationTaskConstraintsService::class)->checkConstraints($user, $startDate, $endDate, $userToCreateVacationFor, null);
        } catch (GuildConflictError) {
            throw new VacationConstraintsError('Cannot create vacation due to guild or department conflict.');
        } catch (CannotCreateVacationForOtherReasonsError) {
            throw new VacationConstraintsError('Cannot create vacation due to some other reasons.');
        } catch (VacationDaysExceededError) {
            throw new VacationConstraintsError('Cannot create vacation: allotted vacation days exceeded.');
        } catch (VacationRemainingDaysInMonthExceededError $e) {
            $monthName = Carbon::createFromDate(null, $e->month)->format('F');
            throw new VacationConstraintsError("Cannot create vacation: max vacation days in {$monthName} exceeded.");
        }

        return app(SpecialTaskService::class)->createVacation($dto, $userToCreateVacationFor);
    }

    protected function rules(array $args = []): array
    {
        $disallowedStatuses = app(TaskService::class)->getDisallowedStatuses(TaskType::VACATION);
        $statusRule = (new Enum(TaskStatus::class))->except($disallowedStatuses);
        return [
            'input' => ['required', 'array'],
            'input.description' => ['nullable', 'string'],
            'input.start_date' => ['required', new DateScalarRule()],
            'input.due_date' => ['required', new DateScalarRule()],
            'input.status' => ['required', 'string', $statusRule],
            'input.for_user_id' => ['nullable', new UserAccessible()],
        ];
    }
}
