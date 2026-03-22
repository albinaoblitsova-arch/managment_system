<?php

declare(strict_types=1);

namespace App\GraphQL\Users\QueryUsers;

use App\GraphQL\Common\FilterApplicator;
use App\GraphQL\Common\PaginatedQuery;
use App\Models\User;
use Closure;
use GraphQL\Type\Definition\ResolveInfo;
use GraphQL\Type\Definition\Type;
use Illuminate\Database\Eloquent\Builder;
use Rebing\GraphQL\Support\Facades\GraphQL;

class UsersQuery extends PaginatedQuery
{
    use FilterApplicator;

    protected $attributes = [
        'name' => 'users',
        'description' => 'A query of users',
    ];

    public function args(): array
    {
        return array_merge(parent::args(), [
            'filters' => ['type' => GraphQL::type('UserFilters')],
        ]);
    }

    public function type(): Type
    {
        return GraphQL::type('PaginatedUsers');
    }

    protected function getModel(): string
    {
        return User::class;
    }

    protected function getQuery($root, $args, $context, ResolveInfo $info, Closure $getSelectFields): Builder
    {
        $query = parent::getQuery($root, $args, $context, $info, $getSelectFields);

        if (isset($args['filters'])) {
            $filters = $args['filters'];

            if (isset($filters['name'])) {
                $this->applyLikeFilter($query, 'name', $filters['name']);
            }

            if (isset($filters['email'])) {
                $query->where('email', $filters['email']);
            }
        }

        $fieldSelection = $info->getFieldSelection(1);
        if ($fieldSelection['data']['tasks'] ?? false) {
            $query->with(['tasks']);
        }
        if ($fieldSelection['data']['projects'] ?? false) {
            $query->with(['projects']);
        }
        if ($fieldSelection['data']['comments'] ?? false) {
            $query->with(['comments']);
        }
        if ($fieldSelection['data']['assignedTasks'] ?? false) {
            $query->with(['assignedTasks']);
        }
        if ($fieldSelection['data']['guild'] ?? false) {
            $query->with(['guild']);
        }

        return $query;
    }
}
