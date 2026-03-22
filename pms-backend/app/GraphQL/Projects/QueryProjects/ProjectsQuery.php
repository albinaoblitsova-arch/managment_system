<?php

declare(strict_types=1);

namespace App\GraphQL\Projects\QueryProjects;

use App\GraphQL\Common\FilterApplicator;
use App\GraphQL\Common\PaginatedQuery;
use App\Models\Project;
use Closure;
use GraphQL\Type\Definition\ResolveInfo;
use GraphQL\Type\Definition\Type;
use Illuminate\Database\Eloquent\Builder;
use Rebing\GraphQL\Support\Facades\GraphQL;

class ProjectsQuery extends PaginatedQuery
{
    use FilterApplicator;

    protected $attributes = [
        'name' => 'projects',
        'description' => 'A query of projects',
    ];

    public function args(): array
    {
        return array_merge(parent::args(), [
            'filters' => ['type' => GraphQL::type('ProjectFilters')],
        ]);
    }

    public function type(): Type
    {
        return GraphQL::type('PaginatedProjects');
    }

    protected function getModel(): string
    {
        return Project::class;
    }

    protected function getQuery($root, $args, $context, ResolveInfo $info, Closure $getSelectFields): Builder
    {
        $query = parent::getQuery($root, $args, $context, $info, $getSelectFields);

        if (isset($args['filters'])) {
            $filters = $args['filters'];

            if (isset($filters['folder_id'])) {
                $this->applyArrayFilter($query, 'folder_id', $filters['folder_id']);
            }

            if (isset($filters['space_id'])) {
                $this->applyArrayFilter($query, 'space_id', $filters['space_id']);
            }

            if (isset($filters['name'])) {
                $this->applyLikeFilter($query, 'name', $filters['name']);
            }

            if (isset($filters['is_archived'])) {
                $query->where('is_archived', $filters['is_archived']);
            }

            if (isset($filters['is_private'])) {
                $query->where('is_private', $filters['is_private']);
            }

            if (isset($filters['member_id'])) {
                $query->whereHas('members', function ($q) use ($filters) {
                    $this->applyArrayFilter($q, 'member_id', $filters['member_id']);
                });
            }
        }

        $fieldSelection = $info->getFieldSelection(1);
        if ($fieldSelection['data']['tasks'] ?? false) {
            $query->with(['tasks']);
        }
        if ($fieldSelection['data']['members'] ?? false) {
            $query->with(['members']);
        }
        if ($fieldSelection['data']['folder'] ?? false) {
            $query->with([
                'folder.projects',
                'folder.space',
            ]);
        }

        return $query->orderBy('name');
    }
}
