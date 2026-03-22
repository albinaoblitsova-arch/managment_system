<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\CustomFields\CfDropdownTaskType;
use App\Enums\TaskStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Auth;

/**
 * @mixin IdeHelperProject
 */
class Project extends Model
{
    use HasFactory;
    use SoftDeletes;

    private const VACATIONS_PROJECT_NAME = 'Vacations';

    public $timestamps = false;

    protected $casts = [
        'weeek_id' => 'integer',
        'is_archived' => 'boolean',
        'is_private' => 'boolean',
        'members_synchronized_at' => 'datetime:Y-m-d\TH:i:sP',
        'clickup_tasks_synchronized_at' => 'datetime:Y-m-d\TH:i:sP',
        'weeek_tasks_downloaded_at' => 'datetime:Y-m-d\TH:i:sP',
        'access_to_clickup_tasks_was_denied' => 'boolean',
        'archived_clickup_tasks_synchronized_at' => 'datetime:Y-m-d\TH:i:sP',
    ];

    public static function getVacationsProject(): Project
    {
        return self::query()->where('name', self::VACATIONS_PROJECT_NAME)->firstOrFail();
    }

    public function folder(): BelongsTo
    {
        return $this->belongsTo(Folder::class);
    }

    public function folderJustForStatuses(): BelongsTo
    {
        return $this->belongsTo(Folder::class, 'folder_id')
            ->withoutGlobalScope('spaceAccessible');
    }

    public function space(): BelongsTo
    {
        return $this->belongsTo(Space::class);
    }

    public function spaceWithoutAccessibilityCheck(): BelongsTo
    {
        return $this->space()->withoutGlobalScope('spaceAccessible');
    }

    public function spaceJustForStatuses(): BelongsTo
    {
        return $this->belongsTo(Space::class, 'space_id')
            ->withoutGlobalScope('spaceAccessible');
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_members', 'project_id', 'member_id')
            ->using(ProjectMember::class);
    }

    protected static function booted(): void
    {
        static::addGlobalScope('projectAccessible', function (Builder $builder): void {
            $builder->where(function (Builder $query): void {
                $user = Auth::user();

                $query->orWhereHas('members', function (Builder $query) use ($user): void {
                    $query->where('member_id', $user->id ?? null);
                });

                if (!($user->is_alien ?? true)) {
                    $query->orWhere(function (Builder $query): void {
                        $query
                            ->where('is_private', false)
                            ->whereHas('space', function (Builder $query): void {
                                $query
                                    ->withoutGlobalScope('spaceAccessible')
                                    ->where('is_private', false);
                            });
                    });
                }
            });
        });
    }

    protected function allowedTaskStatuses(): Attribute
    {
        return Attribute::make(
            get: function ($value, $attributes) {
                return $this->getAllowedTaskStatuses();
            }
        );
    }

    protected function allowedTaskTypes(): Attribute
    {
        return Attribute::make(
            get: function () {
                return $this->getAllowedTaskTypes();
            }
        );
    }

    private function getAllowedTaskStatuses(): array
    {
        if ($this->name === 'MRNT - IS | TM') {
            return [
                TaskStatus::Open->value,
                TaskStatus::Pause->value,
                TaskStatus::ToDo->value,
                TaskStatus::InProgress->value,
                TaskStatus::MergeRequest->value,
                TaskStatus::Checkup->value,
                TaskStatus::QcOnFeature->value,
                TaskStatus::DeployToTest->value,
                TaskStatus::QcOnTest->value,
                TaskStatus::DeployToStage->value,
                TaskStatus::QcOnStage->value,
                TaskStatus::DeployToProd->value,
                TaskStatus::QcOnProd->value,
                TaskStatus::Review->value,
                TaskStatus::Closed->value,
            ];
        }

        $space = $this->spaceJustForStatuses;
        $folder = $this->folderJustForStatuses;
        if ($space->name === 'Administration') {
            if ($this->name === 'Deals') {
                return [
                    TaskStatus::Open->value,
                    TaskStatus::Pause->value,
                    TaskStatus::EstimateNumbered->value,
                    TaskStatus::PendingEstimateNumbered->value,
                    TaskStatus::OfferNumbered->value,
                    TaskStatus::PendingOfferNumbered->value,
                    TaskStatus::ContractNumbered->value,
                    TaskStatus::PendingContractNumbered->value,
                    TaskStatus::Handoff->value,
                    TaskStatus::Fail->value,
                    TaskStatus::Clarify->value,
                    TaskStatus::Closed->value,
                ];
            }

            if ($this->name === 'Payments') {
                return [
                    TaskStatus::Open->value,
                    TaskStatus::Pending->value,
                    TaskStatus::Approved->value,
                    TaskStatus::Closed->value,
                ];
            }
        }

        if ($space->name === 'FEIP') {
            if ($this->name === 'OKR') {
                return [
                    TaskStatus::ToDo->value,
                    TaskStatus::Complete->value,
                ];
            }

            if ($this->name === self::VACATIONS_PROJECT_NAME) {
                return [
                    TaskStatus::Open->value,
                    TaskStatus::Approved->value,
                    TaskStatus::Executed->value,
                    TaskStatus::Closed->value,
                ];
            }
        }

        if (
            $space->name === 'Projects'
            || (
                $space->name === 'Production'
                && $folder !== null
                && ($folder->name === 'Production Projects' || $folder->name === 'Dev Dept. Projects')
            )
        ) {
            $initialStatuses = [
                TaskStatus::Open->value,
                TaskStatus::Pause->value,
                TaskStatus::ToDo->value,
                TaskStatus::InProgress->value,
                TaskStatus::MergeRequest->value,
                TaskStatus::QualityControl->value,
                TaskStatus::Review->value,
                TaskStatus::Closed->value,
            ];

            if ($this->name === 'MLN - Web | TM') {
                $initialStatuses = array_merge($initialStatuses, [TaskStatus::DeployToProd->value]);
            }

            return $initialStatuses;
        }

        if ($space->name === 'Production') {
            if ($this->name === 'DA Hiring') {
                return [
                    TaskStatus::Open->value,
                    TaskStatus::Handoff->value,
                    TaskStatus::Closed->value,
                ];
            }

            if ($this->name === 'DA Presale') {
                return [
                    TaskStatus::Open->value,
                    TaskStatus::InProgress->value,
                    TaskStatus::Closed->value,
                ];
            }

            if ($this->name === 'Dev Presale') {
                return [
                    TaskStatus::OpenNumbered->value,
                    TaskStatus::InProgressNumbered->value,
                    TaskStatus::ReadyNumbered->value,
                    TaskStatus::Closed->value,
                ];
            }

            return [
                TaskStatus::Open->value,
                TaskStatus::Pause->value,
                TaskStatus::ToDo->value,
                TaskStatus::InProgress->value,
                TaskStatus::QualityControl->value,
                TaskStatus::Review->value,
                TaskStatus::Closed->value,
            ];
        }

        if ($space->name === 'Templates' && ($this->name === 'HR - Adaptation Templates' || $this->name === 'HR - Onboarding Templates')) {
            return [
                TaskStatus::Open->value,
                TaskStatus::NewEmployee->value,
                TaskStatus::HrManager->value,
                TaskStatus::ProjectManager->value,
                TaskStatus::TechLead->value,
                TaskStatus::Closed->value,
            ];
        }

        return [
            TaskStatus::Open->value,
            TaskStatus::ToDo->value,
            TaskStatus::Closed->value,
        ];
    }

    private function getAllowedTaskTypes(): array
    {
        return [
            CfDropdownTaskType::OneCee->value,
            CfDropdownTaskType::Analytics->value,
            CfDropdownTaskType::Android->value,
            CfDropdownTaskType::Backend->value,
            CfDropdownTaskType::CM->value,
            CfDropdownTaskType::Content->value,
            CfDropdownTaskType::Design->value,
            CfDropdownTaskType::DevOps->value,
            CfDropdownTaskType::DM->value,
            CfDropdownTaskType::DPM->value,
            CfDropdownTaskType::DS->value,
            CfDropdownTaskType::Frontend->value,
            CfDropdownTaskType::GD->value,
            CfDropdownTaskType::iOS->value,
            CfDropdownTaskType::MPM->value,
            CfDropdownTaskType::PM->value,
            CfDropdownTaskType::PromptEn->value,
            CfDropdownTaskType::QC->value,
            CfDropdownTaskType::Support->value,
            CfDropdownTaskType::Tech->value,
        ];
    }
}
