import { z } from 'zod';

import { TaskDetailsDTOContract } from '~/api/tasks/contracts';

import { type ISODate, ISODateContract } from '~/utils/opaque/iso-date';

export enum VacationDateRangeType {
    Allowed = 'ALLOWED',
    AllowedWithWarning = 'ALLOWED_WITH_WARNING',
    BannedGuildConflictsRed = 'BANNED_GUILD_CONFLICTS_RED',
    BannedOtherReasonsGrey = 'BANNED_OTHER_REASONS_GREY',
}
const VacationDateRangeTypeSchema = z.nativeEnum(VacationDateRangeType);

export enum VacationTaskConstraintPermission {
    ExceedDaysLeft = 'EXCEED_DAYS_LEFT',
    IgnoreBannedGuildConflictsRed = 'IGNORE_BANNED_GUILD_CONFLICTS_RED',
    IgnoreBannedOtherReasonsGrey = 'IGNORE_BANNED_OTHER_REASONS_GREY',
    CanCreateForOtherPeople = 'CAN_CREATE_FOR_OTHER_PEOPLE',
    CanUpdateForOtherPeople = 'CAN_UPDATE_FOR_OTHER_PEOPLE',
    ExceedRemainingDaysInMonth = 'EXCEED_REMAINING_DAYS_IN_MONTH',
}
const VacationTaskConstraintPermissionSchema = z.nativeEnum(VacationTaskConstraintPermission);

const vacationDaysRemainingInMonthSchema = z.object({
    // Number of the month (1-12)
    month: z.number(),
    remaining_days: z.number(),
});

const vacationDateRangeSchema = z.object({
    start_date: ISODateContract,
    end_date: ISODateContract,
    type: VacationDateRangeTypeSchema,
});

const vacationTaskConstraintsSchema = z.object({
    days_left_next_year: z.number(),
    days_left_this_year: z.number(),
    ranges: z.array(vacationDateRangeSchema),
    user: z.object({
        id: z.string(),
    }),
    vacation_days_remaining_in_months_next_year: z
        .array(vacationDaysRemainingInMonthSchema)
        .nullable(),
    vacation_days_remaining_in_months_this_year: z
        .array(vacationDaysRemainingInMonthSchema)
        .nullable(),
});

const vacationTaskConstraintsWithPermissionsSchema = vacationTaskConstraintsSchema.extend({
    permissions: z.array(VacationTaskConstraintPermissionSchema),
});

export const GetVacationTaskConstraintsWithPermissionsContract = z.object({
    vacationTaskConstraints: vacationTaskConstraintsWithPermissionsSchema,
});

export const GetVacationTaskConstraintsContract = z.object({
    vacationTaskConstraints: vacationTaskConstraintsSchema,
});

export const CreateVacationTaskMutationContract = z.object({
    createVacationTaskMutation: TaskDetailsDTOContract,
});

export const UpdateVacationTaskMutationContract = z.object({
    updateVacationTaskMutation: TaskDetailsDTOContract,
});

export type VacationDaysRemainingInMonthDTO = z.infer<typeof vacationDaysRemainingInMonthSchema>;
export type VacationDateRangeDTO = z.infer<typeof vacationDateRangeSchema>;
export type VacationTaskConstraintsDTO = z.infer<typeof vacationTaskConstraintsSchema>;
export type VacationTaskConstraintsWithPermissionsDTO = z.infer<
    typeof vacationTaskConstraintsWithPermissionsSchema
>;
export type CreateVacationTaskInputDTO = {
    description: string;
    due_date: ISODate;
    start_date: ISODate;
    for_user_id: string;
    status: string;
};
export type GetVacationConstraintsPayloadDTO = {
    for_user_id: string;
};
