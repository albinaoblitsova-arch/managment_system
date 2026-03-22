<?php

declare(strict_types=1);

namespace App\GraphQL\Common;

trait Paginatable
{
    protected function paginateResult($query, $page, $perPage)
    {
        $result = $query->paginate($perPage, ['*'], 'page', $page);

        return [
            'data' => $result->items(),
            'paginatorInfo' => [
                'currentPage' => $result->currentPage(),
                'lastPage' => $result->lastPage(),
                'perPage' => $result->perPage(),
                'total' => $result->total(),
                'count' => $result->count(),
                'hasMorePages' => $result->hasMorePages(),
            ],
        ];
    }
}
