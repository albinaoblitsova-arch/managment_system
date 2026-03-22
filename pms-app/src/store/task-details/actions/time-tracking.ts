import type { Event, EventCallable, Store } from 'effector';
import { createApi, createEvent, createStore, merge, restore, sample } from 'effector';

import { pipe } from 'fp-ts/function';

import type { DisclosureModel } from '~/store/shared/disclosure';
import { createDisclosure } from '~/store/shared/disclosure';
import { enqueueSnackbarFx } from '~/store/shared/notistack';

import type {
    CreateTimeRecordInput,
    DeleteTimeRecordInput,
    UpdateTimeRecordInput,
} from '~/api/time-tracking';
import {
    createTimeRecordCreateMutation,
    createTimeRecordDeleteMutation,
    createTimeRecordUpdateMutation,
} from '~/api/time-tracking';
import type { ShortUserInfo } from '~/api/user/contracts';

import { TaskFullLens, type TaskTimeSpent } from '~/types/task/TaskFull';

import {
    timeTrackingCreationFailedSnackbarParams,
    timeTrackingDeletionFailedSnackbarParams,
    timeTrackingUpdateFailedSnackbarParams,
} from '~/utils/notifications/task/time-tracking';
import type { ISODate } from '~/utils/opaque/iso-date';

import type { TaskDetailsActionFactory } from '../shared';

type UpdateTaskTimeSpentKind = 'set' | 'add' | 'remove';
type UpdateTaskTimeSpentItem = {
    taskId: string;
    timeRecordId: string;
    timeSpent: number;
    date: ISODate;
    user: ShortUserInfo;
};
const changeTaskTimeSpentByKind: Record<
    UpdateTaskTimeSpentKind,
    (item: UpdateTaskTimeSpentItem) => (items: TaskTimeSpent[]) => TaskTimeSpent[]
> = {
    set:
        ({ timeRecordId, timeSpent, ...rest }) =>
        items =>
            items.map(item =>
                item.id === timeRecordId
                    ? {
                          id: timeRecordId,
                          time_in_seconds: timeSpent,
                          ...rest,
                      }
                    : item,
            ),
    add:
        ({ timeRecordId, timeSpent, ...rest }) =>
        items => [
            ...items,
            {
                id: timeRecordId,
                time_in_seconds: timeSpent,
                ...rest,
            },
        ],
    remove:
        ({ timeRecordId }) =>
        items =>
            items.filter(({ id }) => id !== timeRecordId),
};

export type EditMode = {
    preselectedDate: Date;
    timeRecordId: string;
    timeRecordedInSeconds: number;
    userId: string;
};

type TaskDetailsTimeTrackingModel = {
    $isTimeRecordCreating: Store<boolean>;
    $isTimeRecordUpdating: Store<boolean>;
    $isTimeRecordDeleting: Store<boolean>;

    $deleteTimeRecordParams: Store<DeleteTimeRecordInput | null>;

    createTimeRecordInitiated: EventCallable<CreateTimeRecordInput>;
    updateTimeRecordInitiated: EventCallable<UpdateTimeRecordInput>;
    deleteTimeRecordInitiated: EventCallable<DeleteTimeRecordInput>;

    addTimeSection: DisclosureModel;
    $editMode: Store<EditMode | null>;
    editModeChanged: EventCallable<EditMode | null>;
    timeSectionClosed: EventCallable<void>;
    refresh: Event<unknown>;
};

export const createTaskDetailsTimeTrackingModel: TaskDetailsActionFactory<
    TaskDetailsTimeTrackingModel
> = ({ currentTaskValidated }) => {
    const addTimeSection = createDisclosure();
    const $editMode = createStore<EditMode | null>(null);

    const { editModeChanged } = createApi($editMode, {
        editModeChanged: (_, editMode: EditMode | null) => editMode,
    });

    const timeSectionClosed = createEvent();

    sample({
        clock: timeSectionClosed,
        target: [addTimeSection.close, $editMode.reinit],
    });

    const createTimeRecordMutation = createTimeRecordCreateMutation();
    const updateTimeRecordMutation = createTimeRecordUpdateMutation();
    const deleteTimeRecordMutation = createTimeRecordDeleteMutation();

    const timeRecordMutationSucceedWithParams = sample({
        clock: [
            createTimeRecordMutation.finished.success,
            updateTimeRecordMutation.finished.success,
            deleteTimeRecordMutation.finished.success,
        ],
        fn: ({ params }) => params,
    });

    sample({
        clock: timeRecordMutationSucceedWithParams,
        target: timeSectionClosed,
    });

    const taskTimeSpentUpdated = sample({
        clock: merge([
            createTimeRecordMutation.finished.success.map(({ result }) => ({
                mode: 'add' as const,
                timeRecordId: result.id,
            })),
            updateTimeRecordMutation.finished.success.map(({ result }) => ({
                mode: 'set' as const,
                timeRecordId: result.id,
            })),
            deleteTimeRecordMutation.finished.success.map(({ params }) => ({
                mode: 'remove' as const,
                timeRecordId: params.id,
            })),
        ]),
        source: timeRecordMutationSucceedWithParams,
        fn: ({ task_id, time_in_seconds, date, user }, taggedParams) => ({
            ...taggedParams,
            taskId: task_id,
            timeSpent: time_in_seconds,
            date,
            user,
        }),
    });

    sample({
        clock: createTimeRecordMutation.finished.failure,
        fn: timeTrackingCreationFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: updateTimeRecordMutation.finished.failure,
        fn: timeTrackingUpdateFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: deleteTimeRecordMutation.finished.failure,
        fn: timeTrackingDeletionFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    const updateTask = sample({
        clock: taskTimeSpentUpdated,
        source: currentTaskValidated,
        fn: (task, { mode, ...timeRecord }) =>
            pipe(
                task,
                TaskFullLens('time_recorded_by_users').modify(
                    changeTaskTimeSpentByKind[mode](timeRecord),
                ),
            ),
    });
    const $deleteTimeRecordParams = restore(
        deleteTimeRecordMutation.started.map(({ params }) => params),
        null,
    );

    return {
        updateTask,

        refresh: merge([
            createTimeRecordMutation.finished.finally,
            updateTimeRecordMutation.finished.finally,
            deleteTimeRecordMutation.finished.finally,
        ]),
        abortRefresh: merge([
            createTimeRecordMutation.started,
            updateTimeRecordMutation.started,
            deleteTimeRecordMutation.started,
        ]),

        $isTimeRecordCreating: createTimeRecordMutation.$pending,
        $isTimeRecordUpdating: updateTimeRecordMutation.$pending,
        $isTimeRecordDeleting: deleteTimeRecordMutation.$pending,

        $deleteTimeRecordParams,

        createTimeRecordInitiated: createTimeRecordMutation.start,
        updateTimeRecordInitiated: updateTimeRecordMutation.start,
        deleteTimeRecordInitiated: deleteTimeRecordMutation.start,

        addTimeSection,
        $editMode,
        editModeChanged,
        timeSectionClosed,
    };
};
