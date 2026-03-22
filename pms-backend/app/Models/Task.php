<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\CustomFields\CfDropdownClientNovelty;
use App\Enums\CustomFields\CfDropdownDepartment;
use App\Enums\CustomFields\CfDropdownFailReason;
use App\Enums\CustomFields\CfDropdownOkrType;
use App\Enums\CustomFields\CfDropdownOrigin;
use App\Enums\CustomFields\CfDropdownOutcome;
use App\Enums\CustomFields\CfDropdownProjectNovelty;
use App\Enums\CustomFields\CfDropdownProjectType;
use App\Enums\CustomFields\CfDropdownScope;
use App\Enums\CustomFields\CfDropdownSource;
use App\Enums\CustomFields\CfDropdownTaskType;
use App\Enums\CustomFieldType;
use App\Enums\TaskType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @mixin IdeHelperTask
 */
class Task extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $casts = [
        'weeek_id' => 'integer',
        'is_archived' => 'boolean',
        'due_date' => 'datetime:Y-m-d',
        'start_date' => 'datetime:Y-m-d',
        'comments_synchronized_at' => 'datetime:Y-m-d\TH:i:sP',
        'created_at' => 'datetime:Y-m-d\TH:i:sP',
        'updated_at' => 'datetime:Y-m-d\TH:i:sP',
        'cf_people_salesman' => 'array',
        'cf_people_manager' => 'array',
        'type' => TaskType::class,
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function projectWithoutAccessibilityCheck(): BelongsTo
    {
        return $this->project()->withoutGlobalScope('projectAccessible');
    }

    public function getAvailableCustomFields(): array
    {
        $project = $this->projectWithoutAccessibilityCheck;
        $space = $project->spaceWithoutAccessibilityCheck;

        $availableFields = [];

        if (in_array($project->name, ['Sales', 'Deals', 'Deals Archive'])) {
            $availableFields[] = 'cf_dropdown_client_novelty';
            $availableFields[] = 'cf_dropdown_project_novelty';
            $availableFields[] = 'cf_dropdown_project_type';
        }

        if ($project->name === 'Deals') {
            $availableFields[] = 'cf_dropdown_fail_reason';
            $availableFields[] = 'cf_dropdown_outcome';
            $availableFields[] = 'cf_dropdown_source';
        }

        if (in_array($project->name, ['Deals', 'DA Presale', 'Support Presale', 'Dev Presale', 'Deals Archive'])) {
            $availableFields[] = 'cf_people_salesman';
        }

        if ($project->name === 'Payments') {
            $availableFields[] = 'cf_money_amount';
        }

        if (in_array($project->name, ['Archive Schedule', 'Birthdays', 'Events', 'OKR', 'Public', 'Sick Leaves', 'Vacations'])) {
            $availableFields[] = 'cf_dropdown_department';
        }

        if ($project->name === 'Contacts') {
            $availableFields[] = 'cf_email_email';
            $availableFields[] = 'cf_phone_phone';
            $availableFields[] = 'cf_short_text_position';
            $availableFields[] = 'cf_short_text_telegram';
            $availableFields[] = 'cf_short_text_full_name';
        }

        if ($project->name === 'Dev Hiring') {
            $availableFields[] = 'cf_url_test_task_description';
        }

        if (in_array($project->name, ['APX - Web | TM', 'JSA - IS | TM Факторинг', 'TIGR - IS | TM'])) {
            $availableFields[] = 'cf_url_calculation';
        }

        if ($space->name === 'Projects') {
            $availableFields[] = 'cf_dropdown_origin';
            $availableFields[] = 'cf_dropdown_scope';
            $availableFields[] = 'cf_dropdown_task_type';
            $availableFields[] = 'cf_number_initial_estimate';
            $availableFields[] = 'cf_number_release';
        }

        if ($space->name === 'Projects' || in_array($project->name, ['DA Presale', 'Support Presale', 'Dev Presale', 'Payments', 'Billing'])) {
            $availableFields[] = 'cf_people_manager';
        }

        if ($project->name === 'OKR') {
            $availableFields[] = 'cf_dropdown_okr_type';
        }

        return $availableFields;
    }

    public function getDropdownCustomFieldOptions(string $field): ?array
    {
        if (CustomFieldType::fromFieldName($field) !== CustomFieldType::Dropdown) {
            return null;
        }

        $formatCases = static function ($cases) {
            return array_map(static function ($case) {
                return [
                    'value' => $case->name,
                    'label' => $case->value,
                ];
            }, $cases);
        };

        return match ($field) {
            'cf_dropdown_client_novelty' => $formatCases(CfDropdownClientNovelty::cases()),
            'cf_dropdown_project_novelty' => $formatCases(CfDropdownProjectNovelty::cases()),
            'cf_dropdown_project_type' => $formatCases(CfDropdownProjectType::cases()),
            'cf_dropdown_fail_reason' => $formatCases(CfDropdownFailReason::cases()),
            'cf_dropdown_outcome' => $formatCases(CfDropdownOutcome::cases()),
            'cf_dropdown_source' => $formatCases(CfDropdownSource::cases()),
            'cf_dropdown_department' => $formatCases(CfDropdownDepartment::cases()),
            'cf_dropdown_origin' => $formatCases(CfDropdownOrigin::cases()),
            'cf_dropdown_scope' => $formatCases(CfDropdownScope::cases()),
            'cf_dropdown_task_type' => $formatCases(CfDropdownTaskType::cases()),
            'cf_dropdown_okr_type' => $formatCases(CfDropdownOkrType::cases()),
            default => null,
        };
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function assignees(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'task_assignees', 'task_id', 'user_id')
            ->using(TaskAssignee::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function lastComment(): HasOne
    {
        return $this->hasOne(Comment::class)->latest('datetime');
    }

    public function timeRecords(): HasMany
    {
        return $this->hasMany(TimeRecord::class);
    }

    protected static function booted(): void
    {
        static::addGlobalScope('taskAccessible', function (Builder $builder): void {
            $builder->whereHas('project');
        });
    }
}
