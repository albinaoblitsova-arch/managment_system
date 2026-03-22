<?php

declare(strict_types=1);

namespace App\GraphQL\Common;

use Closure;
use GraphQL;
use GraphQL\Type\Definition\ResolveInfo;
use GraphQL\Type\Definition\Type;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Rebing\GraphQL\Support\Query;

abstract class PaginatedQuery extends Query
{
    public function args(): array
    {
        return [
            'id' => [
                'name' => 'id',
                'type' => GraphQL::type('NumericString'),
                'description' => 'The id of the item',
            ],
            'page' => [
                'name' => 'page',
                'type' => Type::int(),
                'defaultValue' => 1,
            ],
            'first' => [
                'name' => 'first',
                'type' => Type::int(),
                'defaultValue' => 15,
            ],
            'all' => [
                'name' => 'all',
                'type' => Type::boolean(),
                'description' => 'If true, returns all items without pagination',
                'defaultValue' => false,
            ],
        ];
    }

    public function resolve($root, $args, $context, ResolveInfo $info, Closure $getSelectFields)
    {
        $query = $this
            ->getQuery($root, $args, $context, $info, $getSelectFields)
            ->orderByDesc('id');

        if (isset($args['id'])) {
            return $this->resolveById($query, $args['id']);
        }

        if ($args['all']) {
            return $this->resolveAll($query);
        }

        return $this->resolvePaginated($query, $args['page'], $args['first']);
    }

    /** @return class-string<Model>|Model */
    abstract protected function getModel(): string;

    protected function getQuery($root, $args, $context, ResolveInfo $info, Closure $getSelectFields): Builder
    {
        return $this->getModel()::query();
    }

    protected function resolveById(Builder $query, $id): array
    {
        $items = $query->where('id', $id)->get();
        return $this->formatResult($items, 1, $items->count());
    }

    protected function resolveAll(Builder $query): array
    {
        $items = $query->limit(1000)->get();
        return $this->formatResult($items, 1, $items->count());
    }

    protected function resolvePaginated(Builder $query, int $page, int $perPage): array
    {
        $items = $query->paginate($perPage, ['*'], 'page', $page);
        return $this->formatResult($items, $page, $perPage, $items->total());
    }

    protected function formatResult($items, int $page, int $perPage, ?int $total = null): array
    {
        $total = $total ?? $items->count();
        return [
            'data' => $items,
            'paginatorInfo' => [
                'currentPage' => $page,
                'perPage' => $perPage,
                'total' => $total,
                'lastPage' => ($perPage === 0) ? 0 : ceil($total / $perPage),
            ],
        ];
    }
}
