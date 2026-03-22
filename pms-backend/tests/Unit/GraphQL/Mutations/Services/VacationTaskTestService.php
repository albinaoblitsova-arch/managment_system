<?php

declare(strict_types=1);

namespace Tests\Unit\GraphQL\Mutations\Services;

use App\Enums\UserSpecialRoleEnum;
use App\Enums\VacationRestrictionType;
use App\Models\Project;
use App\Models\Space;
use App\Models\User;
use App\Models\UserSpecialRole;
use App\Models\Vacations\VacationRestriction;
use App\Models\Vacations\VacationWave;
use Carbon\Carbon;

class VacationTaskTestService
{
    public function makeQueryParameters(?int $forUserId): array
    {
        $variables = [];
        if ($forUserId !== null) {
            $variables['for_user_id'] = (string)$forUserId;
        }
        return [
            'query' => '
                query($for_user_id: NumericString) {
                    vacationTaskConstraints(for_user_id: $for_user_id) {
                        user {
                           id
                        }
                        days_left_this_year
                        days_left_next_year
                        permissions
                        ranges {
                            start_date
                            end_date
                            type
                        }
                        vacation_days_remaining_in_months_this_year {
                            month
                            remaining_days
                        }
                        vacation_days_remaining_in_months_next_year {
                            month
                            remaining_days
                        }
                        disallowed_statuses
                    }
                }
            ',
            'variables' => $variables,
        ];
    }

    public function createVacationRestriction(
        int $year,
        Carbon $startDate,
        Carbon $endDate,
        VacationRestrictionType $type,
    ): VacationRestriction {
        $restriction = new VacationRestriction();
        $restriction->year = $year;
        $restriction->type = $type;
        $restriction->start_date = $startDate;
        $restriction->end_date = $endDate;
        $restriction->name = 'any name';
        $restriction->save();

        return $restriction;
    }

    public function createVacationWave(int $year, Carbon $startDate, Carbon $endDate): VacationWave
    {
        $wave = new VacationWave();
        $wave->year_to_plan = $year;
        $wave->start_date = $startDate;
        $wave->end_date = $endDate;
        $wave->is_active = true;
        $wave->save();

        return $wave;
    }

    public function deactivateVacationWave(VacationWave $wave): void
    {
        $wave->is_active = false;
        $wave->save();
    }

    public function addUserToVacationWave(User $user, VacationWave $wave): void
    {
        $user->vacationWaves()->attach($wave->id);
    }

    public function dropRestrictions(): void
    {
        VacationRestriction::query()->delete();
    }

    public function assignRole(User $user, ?UserSpecialRoleEnum $role): User
    {
        $user->specialRoles()->delete();
        if ($role !== null) {
            $userRole = new UserSpecialRole();
            $userRole->user_id = $user->id;
            $userRole->role = $role;
            $userRole->save();
        }
        $user->unsetRelation('specialRoles');

        return $user;
    }

    public function createVacationsProject(): Project
    {
        $space = Space::factory()->create(['is_private' => false]);
        return Project::factory()->create(['is_private' => false, 'space_id' => $space->id, 'name' => 'Vacations']);
    }
}
