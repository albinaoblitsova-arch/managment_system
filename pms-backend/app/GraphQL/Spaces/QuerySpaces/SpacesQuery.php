<?php

declare(strict_types=1);

namespace App\GraphQL\Spaces\QuerySpaces;

use App\GraphQL\Common\FilterApplicator;
use App\GraphQL\Common\PaginatedQuery;
use App\Models\Space;
use Closure;
use GraphQL\Type\Definition\ResolveInfo;
use GraphQL\Type\Definition\Type;
use Illuminate\Database\Eloquent\Builder;
use Rebing\GraphQL\Support\Facades\GraphQL;

class SpacesQuery extends PaginatedQuery
{
    use FilterApplicator;

    protected $attributes = [
        'name' => 'spaces',
        'description' => 'A query of spaces',
    ];

    public function args(): array
    {
        return array_merge(parent::args(), [
            'filters' => ['type' => GraphQL::type('SpaceFilters')],
        ]);
    }

    public function type(): Type
    {
        return GraphQL::type('PaginatedSpaces');
    }

    protected function getModel(): string
    {
        return Space::class;
    }

    protected function getQuery($root, $args, $context, ResolveInfo $info, Closure $getSelectFields): Builder
    {
        $query = parent::getQuery($root, $args, $context, $info, $getSelectFields);

        if (isset($args['filters'])) {
            $filters = $args['filters'];

            if (isset($filters['name'])) {
                $this->applyLikeFilter($query, 'name', $filters['name']);
            }

            if (isset($filters['is_private'])) {
                $query->where('is_private', $filters['is_private']);
            }

            if (isset($filters['is_archived'])) {
                $query->where('is_archived', $filters['is_archived']);
            }
        }

        $fieldSelection = $info->getFieldSelection(1);
        if ($fieldSelection['data']['folders'] ?? false) {
            $query->with([
                'folders.projects',
            ]);
        }
        if ($fieldSelection['data']['projects'] ?? false) {
            $query->with(['projects']);
        }
        if ($fieldSelection['data']['members'] ?? false) {
            $query->with(['members']);
        }

        return $query;
    }
}
