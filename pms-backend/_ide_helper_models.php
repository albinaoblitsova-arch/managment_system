<?php

// @formatter:off
// phpcs:ignoreFile
/**
 * A helper file for your Eloquent Models
 * Copy the phpDocs from this file to the correct Model,
 * And remove them from this file, to prevent double declarations.
 *
 * @author Barry vd. Heuvel <barryvdh@gmail.com>
 */


namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property string|null $clickup_id
 * @property int $task_id
 * @property int $author_id
 * @property string $text
 * @property \Illuminate\Support\Carbon $datetime
 * @property-read \App\Models\User $author
 * @property-read \App\Models\Task $task
 * @method static \Database\Factories\CommentFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Comment newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Comment newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Comment query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Comment whereAuthorId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Comment whereClickupId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Comment whereDatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Comment whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Comment whereTaskId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Comment whereText($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperComment {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property string|null $clickup_id
 * @property int $space_id
 * @property string $name
 * @property bool $is_archived
 * @property \Illuminate\Support\Carbon|null $lists_synchronized_at
 * @property \Illuminate\Support\Carbon|null $deleted_at
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\User> $members
 * @property-read int|null $members_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Project> $projects
 * @property-read int|null $projects_count
 * @property-read \App\Models\Space $space
 * @method static \Database\Factories\FolderFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder onlyTrashed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder whereClickupId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder whereDeletedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder whereIsArchived($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder whereListsSynchronizedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder whereSpaceId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder withTrashed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Folder withoutTrashed()
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperFolder {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property string $name
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\User> $users
 * @property-read int|null $users_count
 * @method static \Database\Factories\GuildFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Guild newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Guild newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Guild query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Guild whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Guild whereName($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperGuild {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property string|null $clickup_id
 * @property int|null $weeek_id
 * @property int|null $folder_id
 * @property int $space_id
 * @property string $name
 * @property bool $is_archived
 * @property bool $is_private
 * @property \Illuminate\Support\Carbon|null $members_synchronized_at
 * @property \Illuminate\Support\Carbon|null $clickup_tasks_synchronized_at
 * @property \Illuminate\Support\Carbon|null $weeek_tasks_downloaded_at
 * @property bool $access_to_clickup_tasks_was_denied
 * @property \Illuminate\Support\Carbon|null $archived_clickup_tasks_synchronized_at
 * @property \Illuminate\Support\Carbon|null $deleted_at
 * @property string|null $description
 * @property-read mixed $allowed_task_statuses
 * @property-read mixed $allowed_task_types
 * @property-read \App\Models\Folder|null $folder
 * @property-read \App\Models\Folder|null $folderJustForStatuses
 * @property-read \App\Models\ProjectMember|null $pivot
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\User> $members
 * @property-read int|null $members_count
 * @property-read \App\Models\Space $space
 * @property-read \App\Models\Space $spaceJustForStatuses
 * @property-read \App\Models\Space $spaceWithoutAccessibilityCheck
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Task> $tasks
 * @property-read int|null $tasks_count
 * @method static \Database\Factories\ProjectFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project onlyTrashed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereAccessToClickupTasksWasDenied($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereArchivedClickupTasksSynchronizedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereClickupId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereClickupTasksSynchronizedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereDeletedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereDescription($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereFolderId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereIsArchived($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereIsPrivate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereMembersSynchronizedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereSpaceId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereWeeekId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project whereWeeekTasksDownloadedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project withTrashed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Project withoutTrashed()
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperProject {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property int $project_id
 * @property int $member_id
 * @property-read \App\Models\User $member
 * @property-read \App\Models\Project $project
 * @method static \Database\Factories\ProjectMemberFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectMember newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectMember newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectMember query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectMember whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectMember whereMemberId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectMember whereProjectId($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperProjectMember {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property int $project_id
 * @property int $task_id
 * @property int $position
 * @property-read \App\Models\Project $project
 * @property-read \App\Models\Task $task
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectTaskOrder newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectTaskOrder newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectTaskOrder query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectTaskOrder whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectTaskOrder wherePosition($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectTaskOrder whereProjectId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|ProjectTaskOrder whereTaskId($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperProjectTaskOrder {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property int $project_id
 * @property int $service_user_id
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @property int $cron_user_id
 * @property int $responsible_vacations_user_id
 * @property-read \App\Models\Project|null $careProject
 * @property-read \App\Models\User $cronUser
 * @property-read \App\Models\User $responsibleVacationsUser
 * @property-read \App\Models\User $serviceUser
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings whereCronUserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings whereProjectId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings whereResponsibleVacationsUserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings whereServiceUserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Settings whereUpdatedAt($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperSettings {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property string|null $clickup_id
 * @property string $name
 * @property bool $is_private
 * @property bool $is_archived
 * @property \Illuminate\Support\Carbon|null $folders_synchronized_at
 * @property \Illuminate\Support\Carbon|null $lists_synchronized_at
 * @property \Illuminate\Support\Carbon|null $deleted_at
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Folder> $folders
 * @property-read int|null $folders_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\User> $members
 * @property-read int|null $members_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Project> $projects
 * @property-read int|null $projects_count
 * @method static \Database\Factories\SpaceFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space onlyTrashed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space whereClickupId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space whereDeletedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space whereFoldersSynchronizedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space whereIsArchived($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space whereIsPrivate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space whereListsSynchronizedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space withTrashed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Space withoutTrashed()
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperSpace {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property string|null $clickup_id
 * @property string|null $parent_clickup_id
 * @property int|null $weeek_id
 * @property int|null $parent_weeek_id
 * @property int $project_id
 * @property int|null $parent_id
 * @property string $name
 * @property string|null $description
 * @property string $status
 * @property int $author_id
 * @property \Illuminate\Support\Carbon|null $due_date
 * @property \Illuminate\Support\Carbon|null $start_date
 * @property int|null $estimate_in_minutes
 * @property string|null $downloaded_from_weeek_at
 * @property bool $access_to_comments_was_denied
 * @property string|null $cf_dropdown_client_novelty
 * @property string|null $cf_dropdown_fail_reason
 * @property string|null $cf_dropdown_outcome
 * @property string|null $cf_dropdown_project_novelty
 * @property string|null $cf_dropdown_project_type
 * @property string|null $cf_dropdown_source
 * @property array|null $cf_people_salesman
 * @property string|null $cf_relation_list_contacts
 * @property string|null $cf_money_amount
 * @property string|null $cf_dropdown_department
 * @property string|null $cf_email_email
 * @property string|null $cf_phone_phone
 * @property string|null $cf_short_text_position
 * @property string|null $cf_short_text_telegram
 * @property string|null $cf_short_text_full_name
 * @property string|null $cf_file_cv
 * @property string|null $cf_file_portfolio
 * @property string|null $cf_url_test_task_description
 * @property string|null $cf_long_text_hr_question_1
 * @property string|null $cf_long_text_hr_question_2
 * @property string|null $cf_long_text_hr_question_3
 * @property string|null $cf_url_calculation
 * @property string|null $cf_url_cost
 * @property string|null $cf_url_feature_set
 * @property string|null $cf_dropdown_origin
 * @property string|null $cf_dropdown_scope
 * @property string|null $cf_dropdown_task_type
 * @property string|null $cf_number_initial_estimate
 * @property string|null $cf_number_release
 * @property array|null $cf_people_manager
 * @property string|null $cf_dropdown_okr_type
 * @property \Illuminate\Support\Carbon|null $comments_synchronized_at
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @property \Illuminate\Support\Carbon|null $deleted_at
 * @property bool $is_bug_on_prod
 * @property \App\Enums\TaskType $type
 * @property-read \App\Models\TaskAssignee|null $pivot
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\User> $assignees
 * @property-read int|null $assignees_count
 * @property-read \App\Models\User $author
 * @property-read \Illuminate\Database\Eloquent\Collection<int, Task> $children
 * @property-read int|null $children_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Comment> $comments
 * @property-read int|null $comments_count
 * @property-read \App\Models\Comment|null $lastComment
 * @property-read Task|null $parent
 * @property-read \App\Models\Project $project
 * @property-read \App\Models\Project $projectWithoutAccessibilityCheck
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\TimeRecord> $timeRecords
 * @property-read int|null $time_records_count
 * @method static \Database\Factories\TaskFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task onlyTrashed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereAccessToCommentsWasDenied($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereAuthorId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownClientNovelty($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownDepartment($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownFailReason($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownOkrType($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownOrigin($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownOutcome($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownProjectNovelty($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownProjectType($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownScope($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownSource($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfDropdownTaskType($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfEmailEmail($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfFileCv($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfFilePortfolio($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfLongTextHrQuestion1($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfLongTextHrQuestion2($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfLongTextHrQuestion3($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfMoneyAmount($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfNumberInitialEstimate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfNumberRelease($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfPeopleManager($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfPeopleSalesman($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfPhonePhone($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfRelationListContacts($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfShortTextFullName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfShortTextPosition($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfShortTextTelegram($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfUrlCalculation($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfUrlCost($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfUrlFeatureSet($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCfUrlTestTaskDescription($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereClickupId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCommentsSynchronizedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereDeletedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereDescription($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereDownloadedFromWeeekAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereDueDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereEstimateInMinutes($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereIsBugOnProd($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereParentClickupId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereParentId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereParentWeeekId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereProjectId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereStartDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereType($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task whereWeeekId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task withTrashed()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Task withoutTrashed()
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperTask {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property int $task_id
 * @property int $user_id
 * @property-read \App\Models\Task $task
 * @property-read \App\Models\User $user
 * @method static \Database\Factories\TaskAssigneeFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TaskAssignee newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TaskAssignee newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TaskAssignee query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TaskAssignee whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TaskAssignee whereTaskId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TaskAssignee whereUserId($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperTaskAssignee {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property string|null $weeek_id
 * @property string|null $everhour_id
 * @property int $user_id
 * @property int $task_id
 * @property int $time_in_seconds
 * @property \Illuminate\Support\Carbon $date
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @property-read \App\Models\Task $task
 * @property-read \App\Models\User $user
 * @method static \Database\Factories\TimeRecordFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord whereDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord whereEverhourId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord whereTaskId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord whereTimeInSeconds($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord whereUserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|TimeRecord whereWeeekId($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperTimeRecord {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property string|null $clickup_id
 * @property string|null $weeek_id
 * @property string $name
 * @property string|null $email
 * @property string|null $google_id
 * @property string|null $google_token
 * @property int|null $guild_id
 * @property string|null $avatar_url
 * @property \Illuminate\Support\Carbon|null $avatar_url_updated_at
 * @property \Illuminate\Support\Carbon $google_token_validated_at
 * @property string|null $google_refresh_token
 * @property bool $is_alien
 * @property string $google_token_expires_at
 * @property \Illuminate\Support\Carbon|null $deactivated_at
 * @property int|null $gender
 * @property bool $is_team_lead
 * @property string|null $personal_access_token
 * @property float $full_time_equivalent
 * @property \Illuminate\Support\Carbon|null $current_employment_start_date
 * @property bool $is_eligible_for_vacation
 * @property bool $is_production_worker
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Task> $assignedTasks
 * @property-read int|null $assigned_tasks_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Comment> $comments
 * @property-read int|null $comments_count
 * @property-read \App\Models\Guild|null $guild
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection<int, \Illuminate\Notifications\DatabaseNotification> $notifications
 * @property-read int|null $notifications_count
 * @property-read \App\Models\ProjectMember|null $pivot
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Project> $projects
 * @property-read int|null $projects_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\UserSpecialRole> $specialRoles
 * @property-read int|null $special_roles_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Task> $tasks
 * @property-read int|null $tasks_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Vacations\VacationWave> $vacationWaves
 * @property-read int|null $vacation_waves_count
 * @method static \Database\Factories\UserFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereAvatarUrl($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereAvatarUrlUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereClickupId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereCurrentEmploymentStartDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereDeactivatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereEmail($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereFullTimeEquivalent($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereGender($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereGoogleId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereGoogleRefreshToken($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereGoogleToken($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereGoogleTokenExpiresAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereGoogleTokenValidatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereGuildId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereIsAlien($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereIsEligibleForVacation($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereIsProductionWorker($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereIsTeamLead($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User wherePersonalAccessToken($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereWeeekId($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperUser {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property int $user_id
 * @property \App\Enums\UserSpecialRoleEnum $role
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserSpecialRole newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserSpecialRole newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserSpecialRole query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserSpecialRole whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserSpecialRole whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserSpecialRole whereRole($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserSpecialRole whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserSpecialRole whereUserId($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperUserSpecialRole {}
}

namespace App\Models{
/**
 * 
 *
 * @property int $id
 * @property int $user_id
 * @property int $task_id
 * @property int $position
 * @property-read \App\Models\Task $task
 * @property-read \App\Models\User $user
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserTaskOrder newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserTaskOrder newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserTaskOrder query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserTaskOrder whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserTaskOrder wherePosition($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserTaskOrder whereTaskId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|UserTaskOrder whereUserId($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperUserTaskOrder {}
}

namespace App\Models\Vacations{
/**
 * 
 *
 * @property int $id
 * @property string $name
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationLock newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationLock newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationLock query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationLock whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationLock whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationLock whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationLock whereUpdatedAt($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperVacationLock {}
}

namespace App\Models\Vacations{
/**
 * 
 *
 * @property int $id
 * @property \App\Enums\VacationRestrictionType $type
 * @property int $year
 * @property \Illuminate\Support\Carbon $start_date
 * @property \Illuminate\Support\Carbon $end_date
 * @property string $name
 * @property string|null $description
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction whereDescription($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction whereEndDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction whereStartDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction whereType($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationRestriction whereYear($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperVacationRestriction {}
}

namespace App\Models\Vacations{
/**
 * 
 *
 * @property int $id
 * @property int $year_to_plan
 * @property \Illuminate\Support\Carbon $start_date
 * @property \Illuminate\Support\Carbon $end_date
 * @property bool $is_active
 * @property \Illuminate\Support\Carbon $created_at
 * @property \Illuminate\Support\Carbon $updated_at
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave whereEndDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave whereIsActive($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave whereStartDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|VacationWave whereYearToPlan($value)
 * @mixin \Eloquent
 * @noinspection PhpFullyQualifiedNameUsageInspection
 * @noinspection PhpUnnecessaryFullyQualifiedNameInspection
 */
	#[\AllowDynamicProperties]
	class IdeHelperVacationWave {}
}

