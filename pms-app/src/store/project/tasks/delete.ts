import type { EventCallable } from 'effector';
import { createEvent, merge, sample } from 'effector';

import { concurrency } from '@farfetched/core';

import { countInflight } from '~/store/shared/in-flight';
import { enqueueSnackbarFx } from '~/store/shared/notistack';

import { createDeleteTaskMutation } from '~/api/tasks/delete';

import {
    foldDeletionFailedSnackbarParams,
    foldDeletionSuccessSnackbarParams,
} from '~/utils/notifications/task/deletion';

import type { ProjectTasksActionFactory } from './shared';

type TaskDeleteStartedParams = {
    id: string;
    isSubtask: boolean;
};

type ProjectTaskDeletionModel = {
    taskDeleteStarted: EventCallable<TaskDeleteStartedParams>;
};

export const createProjectTaskDeleteModel: ProjectTasksActionFactory<ProjectTaskDeletionModel> = ({
    kv,
}) => {
    const deleteTaskMutation = createDeleteTaskMutation();
    concurrency(deleteTaskMutation, {
        strategy: 'TAKE_EVERY',
        abortAll: deleteTaskMutation.finished.failure,
    });

    const $deleteTaskMutationInflight = countInflight(deleteTaskMutation);

    const taskDeleteStarted = createEvent<TaskDeleteStartedParams>();

    sample({
        clock: sample({
            clock: taskDeleteStarted,
            source: kv.$kv,
            fn: (tasks, { id, isSubtask }) => {
                if (isSubtask) {
                    return tasks.find(task => task.id === id);
                }
                return tasks.find(task => task.id === id && task.parentId === null);
            },
        }),
        filter: Boolean,
        fn: task => ({ id: task.id }),
        target: deleteTaskMutation.start,
    });

    const deletionCompletedSuccessfully = sample({
        clock: deleteTaskMutation.finished.success,
        filter: $deleteTaskMutationInflight.map(inflight => inflight === 0),
    });

    const deletionCompletedFinally = merge([
        deletionCompletedSuccessfully,
        deleteTaskMutation.finished.failure,
    ]);

    sample({
        clock: deletionCompletedSuccessfully,
        source: taskDeleteStarted,
        fn: ({ isSubtask }) => foldDeletionSuccessSnackbarParams(isSubtask),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: deleteTaskMutation.finished.failure,
        source: taskDeleteStarted,
        fn: ({ isSubtask }) => foldDeletionFailedSnackbarParams(isSubtask),
        target: enqueueSnackbarFx,
    });

    return {
        taskDeleteStarted,
        refresh: deletionCompletedFinally,
        abortRefresh: deleteTaskMutation.started,
    };
};
