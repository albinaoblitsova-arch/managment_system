import type {
    VacationDateRangeType,
    VacationTaskConstraintPermission,
} from '~/api/vacations/contracts';

import type { ISODate } from '~/utils/opaque/iso-date';

export type VacationDaysRemainingInMonth = {
    month: number;
    remainingDays: number;
};

export type VacationDateRange = {
    startDate: ISODate;
    endDate: ISODate;
    type: VacationDateRangeType;
};

export type VacationTaskConstraints = {
    daysLeftNextYear: number;
    daysLeftThisYear: number;
    ranges: VacationDateRange[];
    user: {
        id: string;
    };
    vacationDaysRemainingInMonthsNextYear: VacationDaysRemainingInMonth[] | null;
    vacationDaysRemainingInMonthsThisYear: VacationDaysRemainingInMonth[] | null;
};

export type VacationTaskConstraintsWithPermissions = VacationTaskConstraints & {
    permissions: VacationTaskConstraintPermission[];
};
