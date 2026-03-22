import { endOfMonth, isSameMonth, isSameYear, startOfToday, subMonths } from 'date-fns';
import { enqueueSnackbar } from 'notistack';

import { VacationDateRangeType, VacationTaskConstraintPermission } from '~/api/vacations/contracts';

import type { VacationTaskConstraints } from '~/types/vacations/VacationTaskConstraints';

import { ISODateIso } from '~/utils/opaque/iso-date';

type VacationAvailabilityByDaysCount = {
    isAvailable: boolean;
    remainingDays: number | null;
};

const showMonthRemainingDaysWarning = (remainingDays: number | null) =>
    enqueueSnackbar({
        message:
            remainingDays === null
                ? 'Не удалось получить количество доступных дней'
                : `Превышено доступное количество дней отпуска (${remainingDays}) в месяце`,
        variant: 'warning',
    });

const showYearRemainingDaysWarning = (remainingDays: number) =>
    enqueueSnackbar({
        message: `Превышено доступное количество дней отпуска в году. Осталось ${remainingDays}`,
        variant: 'warning',
    });

export const getBannedRanges = (
    permissions: VacationTaskConstraintPermission[],
): VacationDateRangeType[] => {
    const bannedRangesTypes: VacationDateRangeType[] = [];
    if (!permissions.includes(VacationTaskConstraintPermission.IgnoreBannedGuildConflictsRed)) {
        bannedRangesTypes.push(VacationDateRangeType.BannedGuildConflictsRed);
    }
    if (!permissions.includes(VacationTaskConstraintPermission.IgnoreBannedOtherReasonsGrey)) {
        bannedRangesTypes.push(VacationDateRangeType.BannedOtherReasonsGrey);
    }
    return bannedRangesTypes;
};

const getRemainingDaysForMonth = (
    date: Date,
    constraints: VacationTaskConstraints,
): number | null => {
    const today = startOfToday();
    const selectedMonth = date.getMonth();
    const remainingDaysInMonths = isSameYear(today, date)
        ? constraints.vacationDaysRemainingInMonthsThisYear
        : constraints.vacationDaysRemainingInMonthsNextYear;
    return (
        remainingDaysInMonths?.find(item => item.month === selectedMonth + 1)?.remainingDays ?? null
    );
};

const isEndDateAvailableInMonth = (
    date: Date,
    constraints: VacationTaskConstraints,
    startDate: Date,
): VacationAvailabilityByDaysCount => {
    const remainingDays = getRemainingDaysForMonth(date, constraints);

    // If null, per-month restrictions do not apply - allow the date
    if (remainingDays === null) {
        return {
            isAvailable: true,
            remainingDays,
        };
    }

    const endDay = date.getDate();

    let isAvailable = true;

    if (isSameMonth(startDate, date)) {
        const startDay = startDate.getDate();
        if (endDay - startDay + 1 > remainingDays) {
            isAvailable = false;
        }
    } else if (endDay > remainingDays) {
        isAvailable = false;
    }

    return {
        isAvailable,
        remainingDays,
    };
};

const isStartDateAvailableInMonth = (
    date: Date,
    constraints: VacationTaskConstraints,
    dueDate: Date,
): VacationAvailabilityByDaysCount => {
    const remainingDays = getRemainingDaysForMonth(date, constraints);

    // If null, per-month restrictions do not apply - allow the date
    if (remainingDays === null) {
        return {
            isAvailable: true,
            remainingDays,
        };
    }

    const startDay = date.getDate();
    const endDay = isSameMonth(dueDate, date)
        ? dueDate.getDate()
        : endOfMonth(startOfToday()).getDate();

    return {
        isAvailable: endDay - startDay + 1 <= remainingDays,
        remainingDays,
    };
};

const getRemainingDaysForYear = (date: Date, constraints: VacationTaskConstraints): number => {
    const today = startOfToday();
    return isSameYear(today, date) ? constraints.daysLeftThisYear : constraints.daysLeftNextYear;
};

const isEndDateAvailableInYear = (
    date: Date,
    constraints: VacationTaskConstraints,
    startDate: Date,
): VacationAvailabilityByDaysCount => {
    const remainingDays = getRemainingDaysForYear(date, constraints);

    const endDay = date.getDate();

    let isAvailable: boolean;

    if (isSameMonth(startDate, date)) {
        const startDay = startDate.getDate();
        isAvailable = endDay - startDay + 1 <= remainingDays;
    } else {
        const daysInPreviousMonth = endOfMonth(subMonths(startOfToday(), 1)).getDate();
        isAvailable = endDay + (daysInPreviousMonth - startDate.getDate() + 1) <= remainingDays;
    }

    return {
        isAvailable,
        remainingDays,
    };
};

const isStartDateAvailableInYear = (
    date: Date,
    constraints: VacationTaskConstraints,
    dueDate: Date,
): VacationAvailabilityByDaysCount => {
    const remainingDays = getRemainingDaysForYear(date, constraints);

    const startDay = date.getDate();
    const endDay = isSameMonth(dueDate, date)
        ? dueDate.getDate()
        : endOfMonth(startOfToday()).getDate();

    let isAvailable: boolean;

    if (isSameMonth(dueDate, date)) {
        isAvailable = endDay - startDay + 1 <= remainingDays;
    } else {
        isAvailable = endDay - startDay + 1 + dueDate.getDate() <= remainingDays;
    }

    return {
        isAvailable,
        remainingDays,
    };
};

export const changeVacationEndDate = (
    date: Date | null,
    startDate: Date | null,
    onDueDateChanged: (d: Date | null) => void,
    onStartDateChanged: (d: Date | null) => void,
    permissions: VacationTaskConstraintPermission[],
    selectedUserVacationTaskConstraints: VacationTaskConstraints,
    bannedRangesTypes: VacationDateRangeType[],
): { success: boolean } => {
    if (date === null) return { success: false };

    if (startDate === null) {
        onDueDateChanged(date);
        return { success: false };
    }

    if (!permissions.includes(VacationTaskConstraintPermission.ExceedRemainingDaysInMonth)) {
        const { isAvailable, remainingDays } = isEndDateAvailableInMonth(
            date,
            selectedUserVacationTaskConstraints,
            startDate,
        );
        if (!isAvailable) {
            showMonthRemainingDaysWarning(remainingDays);
            return { success: false };
        }
    }

    if (!permissions.includes(VacationTaskConstraintPermission.ExceedDaysLeft)) {
        const { isAvailable, remainingDays } = isEndDateAvailableInYear(
            date,
            selectedUserVacationTaskConstraints,
            startDate,
        );

        if (remainingDays === null) {
            return { success: false };
        }

        if (!isAvailable) {
            showYearRemainingDaysWarning(remainingDays);
            return { success: false };
        }
    }

    onDueDateChanged(date);

    if (date.getTime() < startDate.getTime()) onStartDateChanged(null);

    const isBanned = selectedUserVacationTaskConstraints.ranges.some(
        item =>
            bannedRangesTypes.includes(item.type) &&
            item.startDate >= ISODateIso.to(startDate) &&
            item.endDate <= ISODateIso.to(date),
    );

    if (isBanned) onStartDateChanged(null);

    return { success: true };
};

export const changeVacationStartDate = (
    date: Date | null,
    dueDate: Date | null,
    onDueDateChanged: (d: Date | null) => void,
    onStartDateChanged: (d: Date | null) => void,
    permissions: VacationTaskConstraintPermission[],
    selectedUserVacationTaskConstraints: VacationTaskConstraints,
    bannedRangesTypes: VacationDateRangeType[],
): { success: boolean } => {
    if (date === null) return { success: false };

    if (dueDate === null) {
        onStartDateChanged(date);
        return { success: false };
    }

    if (!permissions.includes(VacationTaskConstraintPermission.ExceedRemainingDaysInMonth)) {
        const { isAvailable, remainingDays } = isStartDateAvailableInMonth(
            date,
            selectedUserVacationTaskConstraints,
            dueDate,
        );
        if (!isAvailable) {
            showMonthRemainingDaysWarning(remainingDays);
            return { success: false };
        }
    }

    if (!permissions.includes(VacationTaskConstraintPermission.ExceedDaysLeft)) {
        const { isAvailable, remainingDays } = isStartDateAvailableInYear(
            date,
            selectedUserVacationTaskConstraints,
            dueDate,
        );

        if (remainingDays === null) {
            return { success: false };
        }

        if (!isAvailable) {
            showYearRemainingDaysWarning(remainingDays);
            return { success: false };
        }
    }

    onStartDateChanged(date);

    if (date.getTime() > dueDate.getTime()) onDueDateChanged(null);

    const isBanned = selectedUserVacationTaskConstraints.ranges.some(
        item =>
            bannedRangesTypes.includes(item.type) &&
            item.startDate >= ISODateIso.to(date) &&
            item.endDate <= ISODateIso.to(dueDate),
    );

    if (isBanned) onDueDateChanged(null);

    return { success: true };
};
