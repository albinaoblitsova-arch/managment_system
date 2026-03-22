import { createEvent, createStore, merge, sample } from 'effector';
import type { Gate } from 'effector-react';

import { constant } from 'fp-ts/function';
import * as P from 'fp-ts/Predicate';

import { debounce, readonly } from 'patronum';

import type { UpdateTaskStatusMutation } from '~/api/tasks/update';

import type { TaskStatusNew } from '~/types/task/TaskStatus';
import { BackendStatusClosed } from '~/types/task/TaskStatus';

export type TaskStatusUpdateInitiatedPayload = {
    taskId: string;
    status: TaskStatusNew;
    currentStatus: TaskStatusNew;
    isMilestone: boolean;
    isFullyClosed?: boolean;
};

type TaskCloseVariantChoosePayload = {
    taskId: string;
    status: TaskStatusNew;
};

type TaskCloseStartedPayload = {
    updateSubtasksStatus: boolean;
};

type CreateTaskStatusUpdateModelParams<T> = {
    Gate: Gate<T>;
    updateTaskStatusMutation: UpdateTaskStatusMutation;
};

export const createTaskStatusUpdateModel = <T>(params: CreateTaskStatusUpdateModelParams<T>) => {
    const { Gate, updateTaskStatusMutation } = params;

    const $editedTaskId = createStore<string | null>(null);
    const updateInitiated = createEvent<TaskStatusUpdateInitiatedPayload>();

    const taskStatusUpdateValidated = sample({
        clock: updateInitiated,
        filter: ({ currentStatus, status }) => currentStatus.name !== status.name,
    });

    const closeVariantChooseStarted = createEvent<TaskCloseVariantChoosePayload>();
    const closeVariantChooseEnded = createEvent();
    const closeWithSubtasksInitiated = createEvent();
    const closeWithoutSubtasksInitiated = createEvent();
    const startTaskClose = createEvent<TaskCloseStartedPayload>();

    const shouldUpdateImmediately = ({
        status,
        isMilestone,
        isFullyClosed = false,
    }: TaskStatusUpdateInitiatedPayload) =>
        status.name !== BackendStatusClosed || !isMilestone || isFullyClosed;

    sample({
        clock: taskStatusUpdateValidated,
        filter: P.not(shouldUpdateImmediately),
        fn: ({ taskId, status }) => ({ taskId, status }),
        target: closeVariantChooseStarted,
    });

    sample({
        clock: closeVariantChooseStarted,
        fn: ({ taskId }) => taskId,
        target: $editedTaskId,
    });

    sample({
        clock: closeVariantChooseEnded,
        target: $editedTaskId.reinit,
    });

    sample({
        clock: closeWithSubtasksInitiated,
        fn: constant({
            updateSubtasksStatus: true,
        }),
        target: startTaskClose,
    });

    sample({
        clock: closeWithoutSubtasksInitiated,
        fn: constant({
            updateSubtasksStatus: false,
        }),
        target: startTaskClose,
    });

    const taskCloseStarted = merge([
        sample({
            clock: taskStatusUpdateValidated,
            filter: shouldUpdateImmediately,
            fn: ({ taskId, status }) => ({ id: taskId, status, update_children_status: false }),
        }),
        sample({
            clock: startTaskClose,
            source: closeVariantChooseStarted,
            fn: ({ taskId, status }, { updateSubtasksStatus }) => ({
                id: taskId,
                status,
                update_children_status: updateSubtasksStatus,
            }),
        }),
    ]);

    sample({
        clock: debounce({ source: taskCloseStarted, timeout: 500 }),
        fn: ({ status, ...rest }) => ({ status: status.name, ...rest }),
        target: [updateTaskStatusMutation.start, closeVariantChooseEnded],
    });

    sample({
        clock: Gate.close,
        target: $editedTaskId.reinit,
    });

    return {
        updateInitiated,
        closeVariantChooseStarted,
        closeVariantChooseEnded,
        closeWithSubtasksInitiated,
        closeWithoutSubtasksInitiated,

        closeStarted: readonly(taskCloseStarted),
        $editedTaskId: readonly($editedTaskId),
    };
};

export type TaskStatusUpdateModel = ReturnType<typeof createTaskStatusUpdateModel>;
