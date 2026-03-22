<?php

declare(strict_types=1);

namespace App\GraphQL\TimeRecords\DeleteTimeRecord;

use App\Models\TimeRecord;
use GraphQL;
use GraphQL\Type\Definition\Type;
use Rebing\GraphQL\Support\Type as GraphQLType;

class DeleteTimeRecordResponseType extends GraphQLType
{
    protected $attributes = [
        'name' => 'DeleteTimeRecordResponse',
        'description' => 'Delete time record response',
        'model' => TimeRecord::class,
    ];

    public function fields(): array
    {
        return [
            'id' => [
                'type' => Type::nonNull(GraphQL::type('NumericString')),
                'description' => 'The id of the deleted time record',
            ],
        ];
    }
}
