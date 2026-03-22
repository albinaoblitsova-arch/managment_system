<?php

declare(strict_types=1);

namespace App\GraphQL\Common;

use App\Enums\ComparisonOperator;
use App\Enums\SetOperator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\Relation;

trait FilterApplicator
{
    protected function applyLikeFilter(Builder|Relation $query, string $field, string $value): void
    {
        $query->where($field, 'ilike', '%' . self::escapeLikePattern($value) . '%');
    }

    protected static function escapeLikePattern(string $value): string
    {
        return str_replace(['\\', '%', '_'], ['\\\\', '\%', '\_'], $value);
    }

    protected function applyDateFilter(Builder $query, string $field, array $filter): void
    {
        $operator = ComparisonOperator::tryFrom($filter['operator']) ?? ComparisonOperator::EQ;
        $query->whereDate($field, $operator->value, $filter['date']);
    }

    protected function applyNumberFilter(Builder $query, string $field, array $filter): void
    {
        $operator = ComparisonOperator::tryFrom($filter['operator']) ?? ComparisonOperator::EQ;
        $query->where($field, $operator->value, $filter['value']);
    }

    protected function applyArrayFilter(Builder $query, string $field, array $values): void
    {
        if (!empty($values)) {
            $query->whereIn($field, $values);
        }
    }

    protected function applyTaskFilter(Builder|Relation $query, string $field, array $filter): void
    {
        if (!empty($filter['values'])) {
            $operator = $filter['operator'] ?? SetOperator::IN->value;

            if ($operator === SetOperator::IN->value) {
                $query->whereIn($field, $filter['values']);
            } elseif ($operator === SetOperator::NOT_IN->value) {
                $query->whereNotIn($field, $filter['values']);
            }
        }
    }
}
