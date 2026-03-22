import type { ComboboxItem } from '@mantine/core';

import { createApi, createStore } from 'effector';

import * as D from 'fp-ts/Date';
import { flow, pipe } from 'fp-ts/function';
import * as Ord from 'fp-ts/Ord';
import * as RA from 'fp-ts/ReadonlyArray';
import type * as RR from 'fp-ts/ReadonlyRecord';

import { endOfYear, isAfter, isBefore, startOfYear } from 'date-fns';
import { addYears } from 'date-fns/fp';

import type { Task } from '~/types/task/Task';

import { getNow } from '~/utils/dateUtils';
import { type ISODate, ISODateIso, ISODateTimeToDateIso } from '~/utils/opaque/iso-date';

import { $filteredBySearchTasks } from './shared';

export type TimelineBounds = {
    startDate: Date;
    endDate: Date;
};

const startDate = pipe(getNow(), startOfYear);
const endDate = pipe(startDate, addYears(1), endOfYear);
export const timelineBounds: TimelineBounds = { startDate, endDate };

export type TimelineZoom = 'day' | 'week' | 'month';

type TaskWithNullableDateToOrder = Task & {
    dateToOrder: string | null;
};

type TimelineTask = Task & {
    dateToOrder: ISODate;
};

const TaskByCreatedAtOrd: Ord.Ord<TimelineTask> = pipe(
    D.Ord,
    Ord.reverse,
    Ord.contramap(task => ISODateTimeToDateIso.to(task.createdAt)),
);

const isTimelineTask = (task: TaskWithNullableDateToOrder): task is TimelineTask =>
    task.dateToOrder !== null;
const isTaskDateToOrderNotBeforePeriodStartDate = (task: TimelineTask, periodStartDate: Date) =>
    isAfter(ISODateIso.from(task.dateToOrder), periodStartDate);

const isTaskStartAndDueDatesIntersect = (task: TimelineTask) => {
    if (task.startDate !== null && task.dueDate !== null) {
        return isAfter(ISODateIso.from(task.startDate), ISODateIso.from(task.dueDate));
    }

    return false;
};

export const timelineZoomMap: RR.ReadonlyRecord<TimelineZoom, string> = {
    day: 'дни',
    week: 'недели',
    month: 'месяцы',
};

export const timelineZoomComboboxItems: readonly ComboboxItem[] = pipe(
    ['day', 'week', 'month'] as const,
    RA.map(key => ({ value: key, label: timelineZoomMap[key] })),
);

export const $timelineZoom = createStore<TimelineZoom>('day');

export const { setZoom } = createApi($timelineZoom, {
    setZoom: (_, payload: TimelineZoom) => payload,
});

const $timelineTasks = $filteredBySearchTasks.map(
    flow(
        RA.filter(task => task.parentId === null),
        RA.map(
            (task): TaskWithNullableDateToOrder => ({
                ...task,
                dateToOrder: task.startDate ?? task.dueDate ?? null,
            }),
        ),
        RA.filter(
            (task): task is TimelineTask =>
                isTimelineTask(task) &&
                isTaskDateToOrderNotBeforePeriodStartDate(task, timelineBounds.startDate) &&
                !isTaskStartAndDueDatesIntersect(task),
        ),
        RA.sort(TaskByCreatedAtOrd),
    ),
);

export const $timelineTasksRows = $timelineTasks.map(tasks =>
    tasks.reduce<TimelineTask[][]>((rows, task) => {
        const rowIndex = rows.findIndex(row =>
            row.every(existingTask => {
                const taskStart = task.startDate
                    ? ISODateIso.from(task.startDate)
                    : ISODateIso.from(task.dateToOrder);
                const taskEnd = task.dueDate
                    ? ISODateIso.from(task.dueDate)
                    : ISODateIso.from(task.dateToOrder);

                const existingStart = existingTask.startDate
                    ? ISODateIso.from(existingTask.startDate)
                    : ISODateIso.from(existingTask.dateToOrder);
                const existingEnd = existingTask.dueDate
                    ? ISODateIso.from(existingTask.dueDate)
                    : ISODateIso.from(existingTask.dateToOrder);

                return isBefore(taskEnd, existingStart) || isAfter(taskStart, existingEnd);
            }),
        );

        if (rows[rowIndex] !== undefined && rowIndex !== -1) {
            rows[rowIndex].push(task);
        } else {
            rows.push([task]);
        }

        return rows;
    }, []),
);
