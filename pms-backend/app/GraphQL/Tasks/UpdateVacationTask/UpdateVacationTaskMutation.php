<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\UpdateVacationTask;

use App\Enums\TaskStatus;
use App\Enums\TaskType;
use App\GraphQL\Tasks\Common\TaskService;
use App\GraphQL\Tasks\UpdateTask\UpdateTaskDTO;
use App\GraphQL\Tasks\Vacations\VacationConstraintsError;
use App\Models\Task;
use App\Models\User;
use App\Models\Vacations\VacationLock;
use App\Policies\AppPolicyManager;
use App\Rules\DateScalarRule;
use App\Rules\TaskAccessible;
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
use Webmozart\Assert\Assert;

class UpdateVacationTaskMutation extends Mutation
{
    protected $attributes = [
        'name' => 'updateVacationTaskMutation',
        'description' => 'Updates a vacation task',
    ];

    public function type(): Type
    {
        return GraphQL::type('Task');
    }

    public function args(): array
    {
        return [
            'input' => [
                'type' => GraphQL::type('UpdateVacationTaskInput'),
                'description' => 'Input data to update a vacation',
            ],
        ];
    }

    public function resolve($root, array $args): Task
    {
        VacationLock::acquire();

        $input = $args['input'];

        /** @var Task $task */
        $task = Task::findOrFail((int)$input['id']);

        /** @var User $user */
        $user = Auth::user();
        $dto = new UpdateTaskDTO($input);
        $policyManager = app(AppPolicyManager::class);
        $policyManager->authorize('updateViaVacationUpdate', [$task, $dto]);
        /** @var User $assignee */
        $assignee = $task->assignees()->firstOrFail();
        $policyManager->authorize('updateVacationFor', [$assignee]);

        if ($dto->start_date !== null || $dto->due_date !== null) {
            $startDate = ($dto->start_date !== null) ? new Carbon($dto->start_date) : $task->start_date;
            $endDate = ($dto->due_date !== null) ? new Carbon($dto->due_date) : $task->due_date;
            Assert::true($startDate !== null && $endDate !== null);
            try {
                app(VacationTaskConstraintsService::class)->checkConstraints($user, $startDate, $endDate, $assignee, $task);
            } catch (GuildConflictError) {
                throw new VacationConstraintsError('Cannot update vacation due to guild or department conflict.');
            } catch (CannotCreateVacationForOtherReasonsError) {
                throw new VacationConstraintsError('Cannot update vacation due to some other reasons.');
            } catch (VacationDaysExceededError) {
                throw new VacationConstraintsError('Cannot update vacation: allotted vacation days exceeded.');
            } catch (VacationRemainingDaysInMonthExceededError $e) {
                $monthName = Carbon::createFromDate(null, $e->month)->format('F');
                throw new VacationConstraintsError("Cannot update vacation: max vacation days in {$monthName} exceeded.");
            }
        }

        foreach ($dto->toArray() as $field => $value) {
            $task->{$field} = $value;
        }
        $task->save();

        return $task;
    }

    protected function rules(array $args = []): array
    {
        $disallowedStatuses = app(TaskService::class)->getDisallowedStatuses(TaskType::VACATION);
        $statusRule = (new Enum(TaskStatus::class))->except($disallowedStatuses);
        return [
            'input' => ['required', 'array'],
            'input.id' => ['required', new TaskAccessible()],
            'input.description' => ['nullable', 'string'],
            'input.start_date' => [new DateScalarRule()],
            'input.due_date' => [new DateScalarRule()],
            'input.status' => ['string', $statusRule],
        ];
    }
}
