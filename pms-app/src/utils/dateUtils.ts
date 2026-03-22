import { createEffect, sample } from 'effector';

import type { Duration } from 'date-fns';
import {
    add,
    constructNow,
    differenceInHours,
    differenceInMilliseconds,
    differenceInMinutes,
    differenceInSeconds,
    endOfDay,
    format,
    isPast,
    isThisYear,
    isToday,
    isTomorrow,
    isYesterday,
    setDefaultOptions,
} from 'date-fns';
import { ru } from 'date-fns/locale';

import { appStarted } from '~/store/shared/app-started';

const configureDateFns = () => {
    setDefaultOptions({ locale: ru, weekStartsOn: 1 });
};

const configureDateFnsFx = createEffect({
    handler: configureDateFns,
});

sample({
    clock: appStarted,
    target: configureDateFnsFx,
});

type RelativeDateGetter<R> = (date?: Date) => R;

export const getNow: RelativeDateGetter<Date> = date => constructNow(date);

/**
 * Accepts only natural numbers (not floats)
 * @public
 */
export const durationToHours = (duration: Duration): number => {
    const now = constructNow(getNow());
    return differenceInHours(add(now, duration), now);
};

/**
 * Accepts only natural numbers (not floats)
 * @public
 */
export const durationToMinutes = (duration: Duration): number => {
    const now = constructNow(getNow());
    return differenceInMinutes(add(now, duration), now);
};

/**
 * Accepts only natural numbers (not floats)
 * @public
 */
export const durationToSeconds = (duration: Duration): number => {
    const now = constructNow(getNow());
    return differenceInSeconds(add(now, duration), now);
};

/**
 * Accepts only natural numbers (not floats)
 * @public
 */
export const durationToMilliseconds = (duration: Duration): number => {
    const now = constructNow(getNow());
    return differenceInMilliseconds(add(now, duration), now);
};

export const getColorByDate = (date: Date): string =>
    isPast(endOfDay(date)) ? '#E23131' : '#212529';

const dateMonth = 'd MMMM';
const hoursMinutes = 'HH:mm';

export const formatShortDayMonth = (date: Date) => format(date, 'd MMM').replace(/\.$/, '');

export const formatShortDate = (date: Date): string =>
    isThisYear(date)
        ? formatShortDayMonth(date)
        : `${formatShortDayMonth(date)} '${format(date, 'yy')}`;

export const formatDateTime = (date: Date): string =>
    isThisYear(date)
        ? format(date, `${dateMonth} в ${hoursMinutes}`)
        : format(date, `${dateMonth} yyyy в ${hoursMinutes}`);

export const formatRelativeDate = (date: Date | null): string => {
    if (date === null) return '';
    if (isYesterday(date)) return 'Вчера';
    if (isToday(date)) return 'Сегодня';
    if (isTomorrow(date)) return 'Завтра';
    return formatShortDate(date);
};

export const getDateRangeString = (dateFrom: Date | null, dateTo: Date | null): string => {
    if (dateFrom !== null && dateTo !== null)
        return `${formatRelativeDate(dateFrom)} - ${formatRelativeDate(dateTo)}`;
    if (dateFrom !== null) return formatRelativeDate(dateFrom);
    if (dateTo) return formatRelativeDate(dateTo);
    return '';
};

const clockValue = (value: number): string => value.toString().padStart(2, '0');

export const secondsToFormatHHMM = (seconds: number): string => {
    const totalMinutes = durationToMinutes({ seconds });
    return [
        clockValue(durationToHours({ minutes: totalMinutes })),
        clockValue(totalMinutes % 60),
    ].join(':');
};

export const totalWorkHours = 8;
