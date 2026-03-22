import type { CreateVacationTaskInput } from '~/types/vacations/CreateVacation';
import type {
    VacationDateRange,
    VacationDaysRemainingInMonth,
    VacationTaskConstraints,
    VacationTaskConstraintsWithPermissions,
} from '~/types/vacations/VacationTaskConstraints';

import type {
    CreateVacationTaskInputDTO,
    VacationDateRangeDTO,
    VacationDaysRemainingInMonthDTO,
    VacationTaskConstraintsDTO,
    VacationTaskConstraintsWithPermissionsDTO,
} from './contracts';

const VacationDateRangeDTOToType = (dto: VacationDateRangeDTO): VacationDateRange => ({
    startDate: dto.start_date,
    endDate: dto.end_date,
    type: dto.type,
});

const VacationDaysRemainingInMonthDTOToType = (
    dto: VacationDaysRemainingInMonthDTO,
): VacationDaysRemainingInMonth => ({
    month: dto.month,
    remainingDays: dto.remaining_days,
});

export const VacationTaskConstraintsWithPermissionsDTOToType = (
    dto: VacationTaskConstraintsWithPermissionsDTO,
): VacationTaskConstraintsWithPermissions => ({
    daysLeftThisYear: dto.days_left_this_year,
    daysLeftNextYear: dto.days_left_next_year,
    permissions: dto.permissions,
    ranges: dto.ranges.map(VacationDateRangeDTOToType),
    user: dto.user,
    vacationDaysRemainingInMonthsNextYear:
        dto.vacation_days_remaining_in_months_next_year?.map(
            VacationDaysRemainingInMonthDTOToType,
        ) ?? null,
    vacationDaysRemainingInMonthsThisYear:
        dto.vacation_days_remaining_in_months_this_year?.map(
            VacationDaysRemainingInMonthDTOToType,
        ) ?? null,
});

export const VacationTaskConstraintsDTOToType = (
    dto: VacationTaskConstraintsDTO,
): VacationTaskConstraints => ({
    daysLeftThisYear: dto.days_left_this_year,
    daysLeftNextYear: dto.days_left_next_year,
    ranges: dto.ranges.map(VacationDateRangeDTOToType),
    user: dto.user,
    vacationDaysRemainingInMonthsNextYear:
        dto.vacation_days_remaining_in_months_next_year?.map(
            VacationDaysRemainingInMonthDTOToType,
        ) ?? null,
    vacationDaysRemainingInMonthsThisYear:
        dto.vacation_days_remaining_in_months_this_year?.map(
            VacationDaysRemainingInMonthDTOToType,
        ) ?? null,
});

export const CreateVacationTaskInputTypeToDTO = (
    data: CreateVacationTaskInput,
): CreateVacationTaskInputDTO => ({
    description: data.description,
    for_user_id: data.forUserId,
    start_date: data.startDate,
    due_date: data.dueDate,
    status: data.status.name,
});
