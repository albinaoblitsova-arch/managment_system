<?php

declare(strict_types=1);
use App\GraphQL\Auth\GoogleSSOAuthMutation;
use App\GraphQL\Auth\GoogleSSORedirectQuery;
use App\GraphQL\Auth\LogoutMutation;
use App\GraphQL\Comments\CommentType;
use App\GraphQL\Comments\CreateComment\CreateCommentInputType;
use App\GraphQL\Comments\CreateComment\CreateCommentMutation;
use App\GraphQL\Comments\DeleteComment\DeleteCommentMutation;
use App\GraphQL\Comments\QueryComments\CommentsQuery;
use App\GraphQL\Comments\QueryComments\PaginatedCommentsType;
use App\GraphQL\Comments\UpdateComment\UpdateCommentInputType;
use App\GraphQL\Comments\UpdateComment\UpdateCommentMutation;
use App\GraphQL\Common\Types\ComparisonOperatorEnum;
use App\GraphQL\Common\Types\DateFilterInput;
use App\GraphQL\Common\Types\DateScalar;
use App\GraphQL\Common\Types\DateTimeTzScalar;
use App\GraphQL\Common\Types\FloatFilterInput;
use App\GraphQL\Common\Types\IntFilterInput;
use App\GraphQL\Common\Types\NumericStringScalar;
use App\GraphQL\Common\Types\PaginatorInfoType;
use App\GraphQL\Common\Types\RedirectUrlType;
use App\GraphQL\Common\Types\SetOperatorEnum;
use App\GraphQL\Common\Types\SortDirectionEnum;
use App\GraphQL\Folders\CreateFolder\CreateFolderInputType;
use App\GraphQL\Folders\CreateFolder\CreateFolderMutation;
use App\GraphQL\Folders\DeleteFolder\DeleteFolderMutation;
use App\GraphQL\Folders\FolderType;
use App\GraphQL\Folders\QueryFolders\FolderFiltersType;
use App\GraphQL\Folders\QueryFolders\FoldersQuery;
use App\GraphQL\Folders\QueryFolders\PaginatedFoldersType;
use App\GraphQL\Folders\UpdateFolder\UpdateFolderInputType;
use App\GraphQL\Folders\UpdateFolder\UpdateFolderMutation;
use App\GraphQL\Middleware\PerformTransaction;
use App\GraphQL\Middleware\RequireWriteAbility;
use App\GraphQL\Projects\CreateProject\CreateProjectInputType;
use App\GraphQL\Projects\CreateProject\CreateProjectMutation;
use App\GraphQL\Projects\DeleteProject\DeleteProjectMutation;
use App\GraphQL\Projects\ProjectType;
use App\GraphQL\Projects\QueryProjects\PaginatedProjectsType;
use App\GraphQL\Projects\QueryProjects\ProjectFiltersType;
use App\GraphQL\Projects\QueryProjects\ProjectsQuery;
use App\GraphQL\Projects\UpdateProject\UpdateProjectInputType;
use App\GraphQL\Projects\UpdateProject\UpdateProjectMutation;
use App\GraphQL\Spaces\CreateSpace\CreateSpaceInputType;
use App\GraphQL\Spaces\CreateSpace\CreateSpaceMutation;
use App\GraphQL\Spaces\DeleteSpace\DeleteSpaceMutation;
use App\GraphQL\Spaces\QuerySpaces\PaginatedSpacesType;
use App\GraphQL\Spaces\QuerySpaces\SpaceFiltersType;
use App\GraphQL\Spaces\QuerySpaces\SpacesQuery;
use App\GraphQL\Spaces\SpaceType;
use App\GraphQL\Spaces\UpdateSpace\UpdateSpaceInputType;
use App\GraphQL\Spaces\UpdateSpace\UpdateSpaceMutation;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownClientNoveltyEnum;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownDepartmentEnum;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownFailReasonEnum;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownOkrTypeEnum;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownOriginEnum;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownOutcomeEnum;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownProjectNoveltyEnum;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownProjectTypeEnum;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownScopeEnum;
use App\GraphQL\Tasks\Common\CfDropdownEnums\CfDropdownSourceEnum;
use App\GraphQL\Tasks\Common\CfDropdownTaskTypeFilter;
use App\GraphQL\Tasks\Common\CustomFieldOptionType;
use App\GraphQL\Tasks\Common\CustomFieldType;
use App\GraphQL\Tasks\Common\CustomFieldTypeEnum;
use App\GraphQL\Tasks\Common\SpecialTaskTypeEnum;
use App\GraphQL\Tasks\Common\TaskSpecialActionPermissionEnumType;
use App\GraphQL\Tasks\Common\TaskType;
use App\GraphQL\Tasks\Common\TaskTypeEnumType;
use App\GraphQL\Tasks\Common\UserTimeRecordType;
use App\GraphQL\Tasks\CopyTask\CopyTaskInputType;
use App\GraphQL\Tasks\CopyTask\CopyTaskMutation;
use App\GraphQL\Tasks\CreateCareTask\CreateCareTaskMutation;
use App\GraphQL\Tasks\CreateSpecialTask\CreateSpecialTaskMutation;
use App\GraphQL\Tasks\CreateTask\CreateTaskInputType;
use App\GraphQL\Tasks\CreateTask\CreateTaskMutation;
use App\GraphQL\Tasks\CreateVacationTask\CreateVacationTaskInputType;
use App\GraphQL\Tasks\CreateVacationTask\CreateVacationTaskMutation;
use App\GraphQL\Tasks\DeleteTask\DeleteTaskMutation;
use App\GraphQL\Tasks\QueryTasks\PaginatedTasksType;
use App\GraphQL\Tasks\QueryTasks\TaskFiltersInput;
use App\GraphQL\Tasks\QueryTasks\TaskSortInput;
use App\GraphQL\Tasks\QueryTasks\TasksQuery;
use App\GraphQL\Tasks\QueryTasks\TaskStatusFilter;
use App\GraphQL\Tasks\SetTaskAssignees\SetTaskAssigneesMutation;
use App\GraphQL\Tasks\SetTaskEstimate\SetTaskEstimateInputType;
use App\GraphQL\Tasks\SetTaskEstimate\SetTaskEstimateMutation;
use App\GraphQL\Tasks\SetTaskInitialEstimate\SetTaskInitialEstimateInputType;
use App\GraphQL\Tasks\SetTaskInitialEstimate\SetTaskInitialEstimateMutation;
use App\GraphQL\Tasks\UpdateTask\UpdateTaskInputType;
use App\GraphQL\Tasks\UpdateTask\UpdateTaskMutation;
use App\GraphQL\Tasks\UpdateVacationTask\UpdateVacationTaskInputType;
use App\GraphQL\Tasks\UpdateVacationTask\UpdateVacationTaskMutation;
use App\GraphQL\Tasks\VacationTaskConstraintsQuery\VacationDateRangeType;
use App\GraphQL\Tasks\VacationTaskConstraintsQuery\VacationDateRangeTypeEnumType;
use App\GraphQL\Tasks\VacationTaskConstraintsQuery\VacationDaysRemainingInMonthType;
use App\GraphQL\Tasks\VacationTaskConstraintsQuery\VacationTaskConstraintsQuery;
use App\GraphQL\Tasks\VacationTaskConstraintsQuery\VacationTaskConstraintsType;
use App\GraphQL\Tasks\VacationTaskConstraintsQuery\VacationTaskPermissionEnumType;
use App\GraphQL\TimeRecords\CreateTimeRecord\CreateTimeRecordInputType;
use App\GraphQL\TimeRecords\CreateTimeRecord\CreateTimeRecordMutation;
use App\GraphQL\TimeRecords\DeleteTimeRecord\DeleteTimeRecordMutation;
use App\GraphQL\TimeRecords\DeleteTimeRecord\DeleteTimeRecordResponseType;
use App\GraphQL\TimeRecords\QueryTimeRecords\ProjectTimeRecordsType;
use App\GraphQL\TimeRecords\QueryTimeRecords\ProjectTimeRecordType;
use App\GraphQL\TimeRecords\QueryTimeRecords\UserDailyTimeRecordsQuery;
use App\GraphQL\TimeRecords\QueryTimeRecords\UserTaskTimeRecordsQuery;
use App\GraphQL\TimeRecords\TimeRecordType;
use App\GraphQL\TimeRecords\UpdateTimeRecord\UpdateTimeRecordInputType;
use App\GraphQL\TimeRecords\UpdateTimeRecord\UpdateTimeRecordMutation;
use App\GraphQL\Users\AddUserToProject\AddUserToProjectMutation;
use App\GraphQL\Users\Common\GuildPermissionEnumType;
use App\GraphQL\Users\Common\GuildType;
use App\GraphQL\Users\Common\UserType;
use App\GraphQL\Users\CreateUser\CreateUserInputType;
use App\GraphQL\Users\CreateUser\CreateUserMutation;
use App\GraphQL\Users\DeleteUser\DeleteUserMutation;
use App\GraphQL\Users\QueryUsers\CurrentUserQuery;
use App\GraphQL\Users\QueryUsers\PaginatedUsersType;
use App\GraphQL\Users\QueryUsers\UserFiltersType;
use App\GraphQL\Users\QueryUsers\UsersQuery;
use App\GraphQL\Users\RemoveUserFromProject\RemoveUserFromProjectMutation;
use App\GraphQL\Users\UpdateUser\UpdateUserInputType;
use App\GraphQL\Users\UpdateUser\UpdateUserMutation;
use App\Http\Middleware\SanctumTokenAuth;
use App\Http\Middleware\VerifiedAuthenticate;
use Rebing\GraphQL\GraphQL;
use Rebing\GraphQL\GraphQLController;
use Rebing\GraphQL\Support\ExecutionMiddleware\AddAuthUserContextValueMiddleware;
use Rebing\GraphQL\Support\ExecutionMiddleware\AutomaticPersistedQueriesMiddleware;
use Rebing\GraphQL\Support\ExecutionMiddleware\ValidateOperationParamsMiddleware;
use Rebing\GraphQL\Support\PaginationType;
use Rebing\GraphQL\Support\SimplePaginationType;

return [
    'route' => [
        // The prefix for routes; do NOT use a leading slash!
        'prefix' => 'graphql',

        // The controller/method to use in GraphQL request.
        // Also supported array syntax: `[\Rebing\GraphQL\GraphQLController::class, 'query']`
        'controller' => GraphQLController::class . '@query',

        // Any middleware for the graphql route group
        // This middleware will apply to all schemas
        'middleware' => [],

        // Additional route group attributes
        //
        // Example:
        //
        // 'group_attributes' => ['guard' => 'api']
        //
        'group_attributes' => [],
    ],

    // The name of the default schema
    // Used when the route group is directly accessed
    'default_schema' => 'default',

    'batching' => [
        // Whether to support GraphQL batching or not.
        // See e.g. https://www.apollographql.com/blog/batching-client-graphql-queries-a685f5bcd41b/
        // for pro and con
        'enable' => true,
    ],

    // The schemas for query and/or mutation. It expects an array of schemas to provide
    // both the 'query' fields and the 'mutation' fields.
    //
    // You can also provide a middleware that will only apply to the given schema
    //
    // Example:
    //
    //  'schemas' => [
    //      'default' => [
    //          'controller' => MyController::class . '@method',
    //          'query' => [
    //              App\GraphQL\Queries\UsersQuery::class,
    //          ],
    //          'mutation' => [
    //
    //          ]
    //      ],
    //      'user' => [
    //          'query' => [
    //              App\GraphQL\Queries\ProfileQuery::class,
    //          ],
    //          'mutation' => [
    //
    //          ],
    //          'middleware' => ['auth'],
    //      ],
    //      'user/me' => [
    //          'query' => [
    //              App\GraphQL\Queries\MyProfileQuery::class,
    //          ],
    //          'mutation' => [
    //
    //          ],
    //          'middleware' => ['auth'],
    //      ],
    //  ]
    //
    'schemas' => [
        'guest' => [
            'query' => [
                'googleSSORedirect' => GoogleSSORedirectQuery::class,
            ],
            'mutation' => [
                'googleSSOAuth' => GoogleSSOAuthMutation::class,
            ],
            'types' => [],
            'middleware' => [
                'api',
            ],
            'method' => ['GET', 'POST'],
            // null inherits global execution_middleware. RequireWriteAbility works correctly
            // for unauthenticated requests (hasTokenWithoutWriteAbility returns false when user is null)
            'execution_middleware' => null,
        ],
        'default' => [
            'query' => [
                'spaces' => SpacesQuery::class,
                'projects' => ProjectsQuery::class,
                'folders' => FoldersQuery::class,
                'comments' => CommentsQuery::class,
                'tasks' => TasksQuery::class,
                'users' => UsersQuery::class,
                'userTaskTimeRecords' => UserTaskTimeRecordsQuery::class,
                'userDailyTimeRecords' => UserDailyTimeRecordsQuery::class,
                'currentUser' => CurrentUserQuery::class,
                'vacationTaskConstraints' => VacationTaskConstraintsQuery::class,
            ],
            'mutation' => [
                'createComment' => CreateCommentMutation::class,
                'updateComment' => UpdateCommentMutation::class,
                'deleteComment' => DeleteCommentMutation::class,
                'createFolder' => CreateFolderMutation::class,
                'updateFolder' => UpdateFolderMutation::class,
                'deleteFolder' => DeleteFolderMutation::class,
                'createProject' => CreateProjectMutation::class,
                'updateProject' => UpdateProjectMutation::class,
                'deleteProject' => DeleteProjectMutation::class,
                'createSpace' => CreateSpaceMutation::class,
                'updateSpace' => UpdateSpaceMutation::class,
                'deleteSpace' => DeleteSpaceMutation::class,
                'createTask' => CreateTaskMutation::class,
                'createSpecialTaskMutation' => CreateSpecialTaskMutation::class,
                'createVacationTaskMutation' => CreateVacationTaskMutation::class,
                'updateVacationTaskMutation' => UpdateVacationTaskMutation::class,
                'updateTask' => UpdateTaskMutation::class,
                'deleteTask' => DeleteTaskMutation::class,
                'createCareTask' => CreateCareTaskMutation::class,
                'createUser' => CreateUserMutation::class,
                'updateUser' => UpdateUserMutation::class,
                'deleteUser' => DeleteUserMutation::class,
                'setTaskAssignees' => SetTaskAssigneesMutation::class,
                'addUserToProject' => AddUserToProjectMutation::class,
                'removeUserFromProject' => RemoveUserFromProjectMutation::class,
                'createTimeRecord' => CreateTimeRecordMutation::class,
                'updateTimeRecord' => UpdateTimeRecordMutation::class,
                'deleteTimeRecord' => DeleteTimeRecordMutation::class,
                'logout' => LogoutMutation::class,
                'copyTask' => CopyTaskMutation::class,
                'setTaskEstimate' => SetTaskEstimateMutation::class,
                'setTaskInitialEstimate' => SetTaskInitialEstimateMutation::class,
            ],
            // The types only available in this schema
            'types' => [
                // ExampleType::class,
            ],

            // Laravel HTTP middleware
            'middleware' => [
                'api',
                SanctumTokenAuth::class,
                VerifiedAuthenticate::class,
            ],

            // Which HTTP methods to support; must be given in UPPERCASE!
            'method' => ['GET', 'POST'],

            // An array of middlewares, overrides the global ones
            'execution_middleware' => null,
        ],
    ],

    // The global types available to all schemas.
    // You can then access it from the facade like this: GraphQL::type('user')
    //
    // Example:
    //
    // 'types' => [
    //     App\GraphQL\Types\UserType::class
    // ]
    //
    'types' => [
        'Space' => SpaceType::class,
        'Project' => ProjectType::class,
        'Folder' => FolderType::class,
        'PaginatorInfo' => PaginatorInfoType::class,
        'PaginatedSpaces' => PaginatedSpacesType::class,
        'PaginatedProjects' => PaginatedProjectsType::class,
        'PaginatedFolders' => PaginatedFoldersType::class,
        'Comment' => CommentType::class,
        'PaginatedComments' => PaginatedCommentsType::class,
        'Task' => TaskType::class,
        'TaskTypeEnum' => TaskTypeEnumType::class,
        'TaskSpecialActionPermissionEnum' => TaskSpecialActionPermissionEnumType::class,
        'GuildPermissionEnum' => GuildPermissionEnumType::class,
        'PaginatedTasks' => PaginatedTasksType::class,
        'User' => UserType::class,
        'PaginatedUsers' => PaginatedUsersType::class,
        'CreateCommentInput' => CreateCommentInputType::class,
        'UpdateCommentInput' => UpdateCommentInputType::class,
        'CreateFolderInput' => CreateFolderInputType::class,
        'UpdateFolderInput' => UpdateFolderInputType::class,
        'CreateProjectInput' => CreateProjectInputType::class,
        'UpdateProjectInput' => UpdateProjectInputType::class,
        'CreateSpaceInput' => CreateSpaceInputType::class,
        'UpdateSpaceInput' => UpdateSpaceInputType::class,
        'CreateTaskInput' => CreateTaskInputType::class,
        'CreateVacationTaskInput' => CreateVacationTaskInputType::class,
        'UpdateVacationTaskInput' => UpdateVacationTaskInputType::class,
        'UpdateTaskInput' => UpdateTaskInputType::class,
        'CreateUserInput' => CreateUserInputType::class,
        'UpdateUserInput' => UpdateUserInputType::class,
        'TaskFilters' => TaskFiltersInput::class,
        'SortDirection' => SortDirectionEnum::class,
        'TaskSort' => TaskSortInput::class,
        'DateFilter' => DateFilterInput::class,
        'IntFilter' => IntFilterInput::class,
        'FloatFilter' => FloatFilterInput::class,
        'ComparisonOperatorEnum' => ComparisonOperatorEnum::class,
        'ProjectFilters' => ProjectFiltersType::class,
        'UserFilters' => UserFiltersType::class,
        'SpaceFilters' => SpaceFiltersType::class,
        'FolderFilters' => FolderFiltersType::class,
        'RedirectUrl' => RedirectUrlType::class,
        'Date' => DateScalar::class,
        'DateTimeTz' => DateTimeTzScalar::class,
        'CreateTimeRecordInput' => CreateTimeRecordInputType::class,
        'UpdateTimeRecordInput' => UpdateTimeRecordInputType::class,
        'TimeRecord' => TimeRecordType::class,
        'NumericString' => NumericStringScalar::class,
        'DeleteTimeRecordResponse' => DeleteTimeRecordResponseType::class,
        'UserTimeRecord' => UserTimeRecordType::class,
        'CfDropdownClientNoveltyEnum' => CfDropdownClientNoveltyEnum::class,
        'CfDropdownFailReasonEnum' => CfDropdownFailReasonEnum::class,
        'CfDropdownOutcomeEnum' => CfDropdownOutcomeEnum::class,
        'CfDropdownProjectNoveltyEnum' => CfDropdownProjectNoveltyEnum::class,
        'CfDropdownProjectTypeEnum' => CfDropdownProjectTypeEnum::class,
        'CfDropdownSourceEnum' => CfDropdownSourceEnum::class,
        'CfDropdownDepartmentEnum' => CfDropdownDepartmentEnum::class,
        'CfDropdownOriginEnum' => CfDropdownOriginEnum::class,
        'CfDropdownScopeEnum' => CfDropdownScopeEnum::class,
        'CfDropdownOkrTypeEnum' => CfDropdownOkrTypeEnum::class,
        'CustomFieldTypeEnum' => CustomFieldTypeEnum::class,
        'SpecialTaskTypeEnum' => SpecialTaskTypeEnum::class,
        'CustomField' => CustomFieldType::class,
        'SetOperatorEnum' => SetOperatorEnum::class,
        'TaskStatusFilter' => TaskStatusFilter::class,
        'CfDropdownTaskTypeFilter' => CfDropdownTaskTypeFilter::class,
        'CustomFieldOption' => CustomFieldOptionType::class,
        'Guild' => GuildType::class,
        'CopyTaskInput' => CopyTaskInputType::class,
        'SetTaskEstimateInput' => SetTaskEstimateInputType::class,
        'SetTaskInitialEstimateInput' => SetTaskInitialEstimateInputType::class,
        'ProjectTimeRecords' => ProjectTimeRecordsType::class,
        'ProjectTimeRecord' => ProjectTimeRecordType::class,
        'VacationTaskConstraints' => VacationTaskConstraintsType::class,
        'VacationDateRange' => VacationDateRangeType::class,
        'VacationDaysRemainingInMonth' => VacationDaysRemainingInMonthType::class,
        'VacationDateRangeTypeEnum' => VacationDateRangeTypeEnumType::class,
        'VacationTaskPermissionEnum' => VacationTaskPermissionEnumType::class,
    ],

    // This callable will be passed the Error object for each errors GraphQL catch.
    // The method should return an array representing the error.
    // Typically:
    // [
    //     'message' => '',
    //     'locations' => []
    // ]
    'error_formatter' => [GraphQL::class, 'formatError'],

    /*
     * Custom Error Handling
     *
     * Expected handler signature is: function (array $errors, callable $formatter): array
     *
     * The default handler will pass exceptions to laravel Error Handling mechanism
     */
    'errors_handler' => [GraphQL::class, 'handleErrors'],

    /*
     * Options to limit the query complexity and depth. See the doc
     * @ https://webonyx.github.io/graphql-php/security
     * for details. Disabled by default.
     */
    'security' => [
        'query_max_complexity' => null,
        'query_max_depth' => null,
        'disable_introspection' => false,
    ],

    /*
     * You can define your own pagination type.
     * Reference \Rebing\GraphQL\Support\PaginationType::class
     */
    'pagination_type' => PaginationType::class,

    /*
     * You can define your own simple pagination type.
     * Reference \Rebing\GraphQL\Support\SimplePaginationType::class
     */
    'simple_pagination_type' => SimplePaginationType::class,

    /*
     * Overrides the default field resolver
     * See http://webonyx.github.io/graphql-php/data-fetching/#default-field-resolver
     *
     * Example:
     *
     * ```php
     * 'defaultFieldResolver' => function ($root, $args, $context, $info) {
     * },
     * ```
     * or
     * ```php
     * 'defaultFieldResolver' => [SomeKlass::class, 'someMethod'],
     * ```
     */
    'defaultFieldResolver' => null,

    // Any headers that will be added to the response returned by the default controller
    'headers' => [],

    /*
     * Any JSON encoding options when returning a response from the default controller
     * See http://php.net/manual/function.json-encode.php for the full list of options
     */
    'json_encoding_options' => JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE,

    /*
     * Automatic Persisted Queries (APQ)
     * See https://www.apollographql.com/docs/apollo-server/performance/apq/
     *
     * Note 1: this requires the `AutomaticPersistedQueriesMiddleware` being enabled
     *
     * Note 2: even if APQ is disabled per configuration and, according to the "APQ specs" (see above)
     *         to return a correct response in case it's not enabled, the middleware needs to be active.
     *         Of course if you know you do not have a need for APQ, feel free to remove the middleware completely.
     */
    'apq' => [
        // Enable/Disable APQ - See https://www.apollographql.com/docs/apollo-server/performance/apq/
        'enable' => env('GRAPHQL_APQ_ENABLE', false),

        // The cache driver used for APQ
        'cache_driver' => env('GRAPHQL_APQ_CACHE_DRIVER', config('cache.default')),

        // The cache prefix
        'cache_prefix' => config('cache.prefix') . ':graphql.apq',

        // The cache ttl in seconds - See https://www.apollographql.com/docs/apollo-server/performance/apq/#adjusting-cache-time-to-live-ttl
        'cache_ttl' => 300,
    ],

    // Execution middlewares
    'execution_middleware' => [
        ValidateOperationParamsMiddleware::class,
        // AutomaticPersistedQueriesMiddleware listed even if APQ is disabled, see the docs for the `'apq'` configuration
        AutomaticPersistedQueriesMiddleware::class,
        AddAuthUserContextValueMiddleware::class,
        // \Rebing\GraphQL\Support\ExecutionMiddleware\UnusedVariablesMiddleware::class,
        RequireWriteAbility::class,
        PerformTransaction::class,
    ],

    // Globally registered ResolverMiddleware
    'resolver_middleware_append' => null,
];
