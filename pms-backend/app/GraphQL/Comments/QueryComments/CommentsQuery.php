<?php

declare(strict_types=1);

namespace App\GraphQL\Comments\QueryComments;

use App\GraphQL\Common\PaginatedQuery;
use App\Models\Comment;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Facades\GraphQL;

class CommentsQuery extends PaginatedQuery
{
    protected $attributes = [
        'name' => 'comments',
        'description' => 'A query of comments',
    ];

    public function type(): Type
    {
        return GraphQL::type('PaginatedComments');
    }

    protected function getModel(): string
    {
        return Comment::class;
    }
}
