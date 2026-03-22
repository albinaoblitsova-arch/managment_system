<?php

declare(strict_types=1);

namespace App\GraphQL\Folders\QueryFolders;

use App\GraphQL\Common\FilterApplicator;
use App\GraphQL\Common\PaginatedQuery;
use App\Models\Folder;
use Closure;
use GraphQL\Type\Definition\ResolveInfo;
use GraphQL\Type\Definition\Type;
use Illuminate\Database\Eloquent\Builder;
use Rebing\GraphQL\Support\Facades\GraphQL;

class FoldersQuery extends PaginatedQuery
{
    use FilterApplicator;

    protected $attributes = [
        'name' => 'folders',
        'description' => 'A query of folders',
    ];

    public function args(): array
    {
        return array_merge(parent::args(), [
            'filters' => ['type' => GraphQL::type('FolderFilters')],
        ]);
    }

    public function type(): Type
    {
        return GraphQL::type('PaginatedFolders');
    }

    protected function getModel(): string
    {
        return Folder::class;
    }

    protected function getQuery($root, $args, $context, ResolveInfo $info, Closure $getSelectFields): Builder
    {
        $query = parent::getQuery($root, $args, $context, $info, $getSelectFields);

        if (isset($args['filters'])) {
            $filters = $args['filters'];

            if (isset($filters['space_id'])) {
                $this->applyArrayFilter($query, 'space_id', $filters['space_id']);
            }

            if (isset($filters['name'])) {
                $this->applyLikeFilter($query, 'name', $filters['name']);
            }

            if (isset($filters['is_archived'])) {
                $query->where('is_archived', $filters['is_archived']);
            }
        }

        $fieldSelection = $info->getFieldSelection(1);
        if ($fieldSelection['data']['projects'] ?? false) {
            $query->with(['projects']);
        }

        return $query;
    }
}
