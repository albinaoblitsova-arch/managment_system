<?php

declare(strict_types=1);

namespace App\GraphQL\Auth;

use GraphQL\Type\Definition\Type;
use Illuminate\Support\Facades\Auth;
use Rebing\GraphQL\Support\Mutation;
use Session;

class LogoutMutation extends Mutation
{
    protected $attributes = [
        'name' => 'logout',
        'description' => 'Logs out the currently authenticated user',
    ];

    public function type(): Type
    {
        return Type::boolean();
    }

    public function resolve($root, array $args): true
    {
        if (Auth::check()) {
            $user = Auth::user();
            if ($user) {
                $user->personal_access_token = null;
                $user->save();
            }
            Auth::logout();
            Session::invalidate();
        }

        return true;
    }
}
