<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\VacationTaskConstraintsQuery;

use App\Enums\TaskType;
use App\GraphQL\Tasks\Common\TaskService;
use App\Models\User;
use App\Models\Vacations\VacationDateRange;
use App\Models\Vacations\VacationDaysRemainingInMonth;
use App\Policies\AppPolicyManager;
use App\Rules\UserAccessible;
use App\Services\VacationTaskConstraints\VacationTaskConstraintsService;
use Closure;
use GraphQL\Type\Definition\ResolveInfo;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Query;

class VacationTaskConstraintsQuery extends Query
{
    protected $attributes = [
        'name' => 'vacation_task_constraints',
        'description' => 'Запрос ограничений на таск на отпуск',
    ];

    public function args(): array
    {
        return array_merge(parent::args(), [
            'for_user_id' => [
                'type' => GraphQL::type('NumericString'),
                'description' => 'The id of the user to view constraints for',
            ],
        ]);
    }

    public function rules(array $args = []): array
    {
        return [
            'for_user_id' => ['nullable', new UserAccessible()],
        ];
    }

    public function type(): Type
    {
        return GraphQL::type('VacationTaskConstraints');
    }

    public function resolve($root, $args, $context, ResolveInfo $info, Closure $getSelectFields): array
    {
        /** @var User $user */
        $user = Auth::user();

        $viewForUserId = $args['for_user_id'] ?? null;
        $userToViewConstraintsFor = ($viewForUserId !== null) ? User::findOrFail($viewForUserId) : $user;
        app(AppPolicyManager::class)->authorize('createVacationFor', [$userToViewConstraintsFor]);

        $constraints = app(VacationTaskConstraintsService::class)->getConstraints($user, $userToViewConstraintsFor, null);

        $formatVacationDaysRemaining
            // @param array<int, VacationDaysRemainingInMonth>|null $daysRemainingInMonth
            = function (?array $daysRemainingInMonth): ?array {
                $result = null;
                foreach ($daysRemainingInMonth ?? [] as $daysInMonth) {
                    $result[] = [
                        'month' => $daysInMonth->month,
                        'total_days' => $daysInMonth->totalDays,
                        'remaining_days' => $daysInMonth->remainingDays,
                    ];
                }
                return $result;
            };
        $daysRemainingThisYear = $formatVacationDaysRemaining($constraints->getMonthToVacationDaysRemainingThisYear());
        $daysRemainingNextYear = $formatVacationDaysRemaining($constraints->getMonthToVacationDaysRemainingNextYear());

        $disallowedStatuses = [];
        foreach (app(TaskService::class)->getDisallowedStatuses(TaskType::VACATION) as $status) {
            $disallowedStatuses[] = $status->value;
        }

        return [
            'user' => $constraints->getUser(),
            'days_left_this_year' => $constraints->getDaysLeftThisYear(),
            'days_left_next_year' => $constraints->getDaysLeftNextYear(),
            'permissions' => $constraints->getPermissions(),
            'ranges' => array_map(function (VacationDateRange $range): array {
                return [
                    'start_date' => $range->getStartDate(),
                    'end_date' => $range->getEndDate(),
                    'type' => $range->getType(),
                ];
            }, $constraints->getRanges()),
            'vacation_days_remaining_in_months_this_year' => $daysRemainingThisYear,
            'vacation_days_remaining_in_months_next_year' => $daysRemainingNextYear,
            'disallowed_statuses' => $disallowedStatuses,
        ];
    }
}
