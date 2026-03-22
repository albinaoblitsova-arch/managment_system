import * as A from 'fp-ts/Array';
import { constNull, flow, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import { pick } from 'fp-ts-std/Struct';

import type { Location } from 'react-router-dom';

import { mapTaskStatus } from '~/api/tasks/lib';

import type { CustomField, CustomFieldViewModel } from '~/types/task/CustomField';
import type { TaskFull } from '~/types/task/TaskFull';

import { ISONumericString } from '~/utils/stringUtils';

export function formatMinutes(minutesToFormat: null): null;
export function formatMinutes(minutesToFormat: number): string;
export function formatMinutes(minutesToFormat: number | null): string | null;
export function formatMinutes(minutesToFormat: number | null): string | null {
    if (minutesToFormat === null) return null;

    const hours = Math.floor(minutesToFormat / 60);
    const minutes = minutesToFormat % 60;

    if (hours > 0 && minutes > 0) {
        return `${hours}ч ${minutes}м`;
    } else if (hours > 0) {
        return `${hours}ч`;
    }
    return `${minutes}м`;
}

const formatPortion = (portion: number | null, whole: number | null) =>
    `${formatMinutes(portion) ?? 0} из ${formatMinutes(whole) ?? 0}`;

export const formatTaskTimeEstimate = (
    totalMinutes: number | null,
    estimateMinutes: number | null,
): string | null => {
    if (
        totalMinutes !== null &&
        totalMinutes > 0 &&
        estimateMinutes !== null &&
        estimateMinutes > 0
    )
        return formatPortion(totalMinutes, estimateMinutes);
    if (totalMinutes !== null && totalMinutes > 0) return formatMinutes(totalMinutes);
    if (estimateMinutes !== null && estimateMinutes > 0) return formatPortion(0, estimateMinutes);
    return null;
};

export const getIsMilestoneProperty = (parentId: string | null, childrenLength?: number): boolean =>
    parentId === null && childrenLength !== undefined && childrenLength > 0;

type GetTaskRouteParams = {
    taskId: string;
    location: Location | undefined;
};
export const getTaskRouteFromLocation = ({ taskId, location }: GetTaskRouteParams) => {
    if (location === undefined) {
        return '';
    }
    const searchParams = new URLSearchParams(location.search);
    searchParams.set('taskId', taskId);
    return `${location.pathname}?${searchParams.toString()}`;
};

type GetUserRouteParams = {
    userId: string | null;
    location: Location | undefined;
    clearSearchParams?: boolean;
};

export const getUserRouteFromLocation = ({
    userId,
    location,
    clearSearchParams = false,
}: GetUserRouteParams) => {
    if (location === undefined) {
        return '';
    }
    const searchParams = new URLSearchParams(clearSearchParams ? '' : location.search);

    if (userId !== null) {
        searchParams.set('userId', userId);
    } else {
        searchParams.delete('userId');
    }
    return `${location.pathname}?${searchParams.toString()}`;
};

const getTaskFieldsOption = (fields: Array<keyof TaskFull>) => (task: TaskFull | null) =>
    pipe(task, O.fromNullable, O.map(pick(fields)));

export const getNullableTaskFields = (fields: Array<keyof TaskFull>) => (task: TaskFull | null) =>
    pipe(task, getTaskFieldsOption(fields), O.getOrElseW(constNull));

export const INITIAL_ESTIMATE_FIELD_NAME = 'cf_number_initial_estimate';
export const isInitialEstimateCustomFieldOrViewModel = (
    field: CustomField | CustomFieldViewModel,
): boolean => field.name === INITIAL_ESTIMATE_FIELD_NAME;
export const extractInitialEstimate = flow(
    O.fromNullable<CustomField[] | null | undefined>,
    O.chain(A.findFirst(item => item.name === INITIAL_ESTIMATE_FIELD_NAME && item.value !== '')),
    O.chainNullableK(item => ISONumericString.from(item.value)),
    O.toNullable,
);

export const getAllowedStatuses = (allowedStatuses: string[], disallowedStatuses: string[]) =>
    A.filterMap((status: string) =>
        disallowedStatuses.includes(status)
            ? O.none
            : O.some(mapTaskStatus(status, allowedStatuses)),
    )(allowedStatuses);
