<?php

declare(strict_types=1);

namespace App\GraphQL\Users\QueryUsers;

use App\Models\User;
use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Facades\GraphQL;
use Rebing\GraphQL\Support\Query;

class CurrentUserQuery extends Query
{
    protected $attributes = [
        'name' => 'currentUser',
        'description' => 'Returns the current authenticated user with internal data',
    ];

    public function type(): Type
    {
        return GraphQL::type('User');
    }

    public function resolve($root, $args): ?User
    {
        $user = Auth::user();
        return $user?->load('guild');
    }
}
