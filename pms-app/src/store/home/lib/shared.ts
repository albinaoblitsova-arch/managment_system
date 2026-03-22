import { constant } from 'fp-ts/function';

import type { JsonApiRequestError } from '@farfetched/core';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

import type { HomeTask } from '~/types/task/Task';

import { getJsonApiErrorText } from '~/utils/ErrorHandler';

export type TasksCollapsed = Record<string, boolean>;

export type SortMode = 'time' | 'manual' | 'status' | 'estimate' | 'spent';
type SortDirection = 'asc' | 'desc';

export type SectionSortSettings = {
    displayMode: SortMode;
    direction: SortDirection;
};

export type TaskOrder = {
    version: number;
    groups: Record<string, string[]>;
    groupSettings: Record<string, Record<string, SectionSortSettings>>;
};

export type TaskGroup = {
    title: string;
    tasks: HomeTask[];
    collapsed: boolean;
};

export const groupTitles = ['Сегодня', 'Просрочено', 'Следующие', 'Не запланировано'];

export const successTaskUpdateSnackbarPayload = constant<EnqueueSnackbarFxParams>({
    message: 'Задача успешно обновлена',
    variant: 'success',
});

export const errorTaskUpdateSnackbarPayload = (
    error: JsonApiRequestError,
): EnqueueSnackbarFxParams => ({
    message: `Ошибка при обновлении задачи: ${getJsonApiErrorText(error)}`,
    variant: 'error',
});

export const successTaskRangeUpdateSnackbarPayload = constant<EnqueueSnackbarFxParams>({
    message: 'Дедлайн задачи изменен',
    variant: 'success',
});

export const errorTaskRangeUpdateSnackbarPayload = constant<EnqueueSnackbarFxParams>({
    message: 'Не удалось изменить дедлайн задачи',
    variant: 'error',
});
