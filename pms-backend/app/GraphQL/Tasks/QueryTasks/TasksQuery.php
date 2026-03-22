<?php

declare(strict_types=1);

namespace App\GraphQL\Tasks\QueryTasks;

use App\GraphQL\Common\FilterApplicator;
use App\GraphQL\Common\PaginatedQuery;
use App\Models\Task;
use Closure;
use GraphQL\Type\Definition\ResolveInfo;
use GraphQL\Type\Definition\Type;
use Illuminate\Database\Eloquent\Builder;
use Rebing\GraphQL\Support\Facades\GraphQL;

class TasksQuery extends PaginatedQuery
{
    use FilterApplicator;

    protected $attributes = [
        'name' => 'tasks',
        'description' => 'Запрос задач',
    ];

    public function args(): array
    {
        return array_merge(parent::args(), [
            'filters' => ['type' => GraphQL::type('TaskFilters')],
            'sort' => ['type' => Type::listOf(GraphQL::type('TaskSort'))],
        ]);
    }

    public function type(): Type
    {
        return GraphQL::type('PaginatedTasks');
    }

    protected function getModel(): string
    {
        return Task::class;
    }

    protected function getQuery($root, $args, $context, ResolveInfo $info, Closure $getSelectFields): Builder
    {
        $query = parent::getQuery($root, $args, $context, $info, $getSelectFields);

        $filters = $args['filters'] ?? null;
        if (isset($args['filters'])) {
            if (isset($filters['project_id'])) {
                $this->applyArrayFilter($query, 'project_id', $filters['project_id']);
            }

            if (isset($filters['name'])) {
                $this->applyLikeFilter($query, 'name', $filters['name']);
            }

            if (isset($filters['description'])) {
                $this->applyLikeFilter($query, 'description', $filters['description']);
            }

            if (isset($filters['status'])) {
                $this->applyTaskFilter($query, 'status', $filters['status']);
            }

            if (isset($filters['author_id'])) {
                $this->applyArrayFilter($query, 'author_id', $filters['author_id']);
            }

            if (isset($filters['due_date'])) {
                $this->applyDateFilter($query, 'due_date', $filters['due_date']);
            }

            if (isset($filters['start_date'])) {
                $this->applyDateFilter($query, 'start_date', $filters['start_date']);
            }

            if (isset($filters['estimate'])) {
                $this->applyNumberFilter($query, 'estimate_in_minutes', $filters['estimate']);
            }

            if (isset($filters['assignee_id'])) {
                $query->whereHas('assignees', function ($q) use ($filters) {
                    $this->applyArrayFilter($q, 'user_id', $filters['assignee_id']);
                });
            }

            if (isset($filters['cf_people_salesman'])) {
                $this->applyJsonArrayFilter($query, 'cf_people_salesman', $filters['cf_people_salesman']);
            }

            if (isset($filters['cf_people_manager'])) {
                $this->applyJsonArrayFilter($query, 'cf_people_manager', $filters['cf_people_manager']);
            }

            if (isset($filters['cf_dropdown_task_type'])) {
                $this->applyTaskFilter($query, 'cf_dropdown_task_type', $filters['cf_dropdown_task_type']);
            }
        }

        if (isset($args['sort'])) {
            foreach ($args['sort'] as $sortItem) {
                foreach ($sortItem as $sortField => $sortDirection) {
                    if ($sortField === 'due_date') {
                        $query->orderByRaw("{$sortField} {$sortDirection} NULLS LAST");
                    }
                }
            }
        }

        $fieldSelection = $info->getFieldSelection(2);
        if ($fieldSelection['data']['total_time_recorded'] ?? false) {
            $query->with(['timeRecords']);
        }
        if ($fieldSelection['data']['time_recorded_by_users'] ?? false) {
            $query->with(['timeRecords', 'timeRecords.user']);
        }
        if ($fieldSelection['data']['assignees'] ?? false) {
            $query->with(['assignees']);
        }
        if ($fieldSelection['data']['comments'] ?? false) {
            $query->with(['comments']);
        }
        if ($fieldSelection['data']['project'] ?? false) {
            $query->with([
                'project',
                'project.space',
                'project.folder',
            ]);
        }
        if ($fieldSelection['data']['customFields'] ?? false) {
            $query->with([
                'projectWithoutAccessibilityCheck.spaceWithoutAccessibilityCheck',
            ]);
        }
        if ($fieldSelection['data']['children'] ?? false) {
            $query->with(['children' => function ($query) use ($filters, $fieldSelection) {
                if (isset($filters['status'])) {
                    $this->applyTaskFilter($query, 'status', $filters['status']);
                }

                if (isset($filters['cf_dropdown_task_type'])) {
                    $this->applyTaskFilter($query, 'cf_dropdown_task_type', $filters['cf_dropdown_task_type']);
                }

                if ($fieldSelection['data']['children']['assignees'] ?? false) {
                    $query->with(['assignees']);
                }
                if ($fieldSelection['data']['children']['comments'] ?? false) {
                    $query->with(['comments']);
                }
                if ($fieldSelection['data']['children']['project'] ?? false) {
                    $query->with([
                        'project',
                        'project.space',
                        'project.folder',
                    ]);
                }
                if ($fieldSelection['data']['children']['customFields'] ?? false) {
                    $query->with([
                        'projectWithoutAccessibilityCheck.spaceWithoutAccessibilityCheck',
                    ]);
                }
                if ($fieldSelection['data']['children']['total_time_recorded'] ?? false) {
                    $query->with(['timeRecords']);
                }
            }]);
        }

        return $query;
    }

    private function applyJsonArrayFilter(Builder $query, string $field, array $values): void
    {
        $query->where(function (Builder $q) use ($field, $values) {
            foreach ($values as $userId) {
                $q
                    ->orWhereRaw("({$field})::jsonb @> ?::jsonb", [json_encode([(int)$userId])])
                    ->orWhereRaw("({$field})::jsonb @> ?::jsonb", [json_encode([(string)$userId])]);
            }
        });
    }
}
