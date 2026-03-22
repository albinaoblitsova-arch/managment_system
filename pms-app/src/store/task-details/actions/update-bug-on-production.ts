import type { EventCallable } from 'effector';
import { createEvent, sample } from 'effector';

import { constant, pipe } from 'fp-ts/function';

import { enqueueSnackbarFx, type EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import type { TaskDetailsActionFactory } from '~/store/task-details/shared';

import { createUpdateTaskBugOnProductionMutation } from '~/api/tasks/update';

import { TaskFullLens } from '~/types/task/TaskFull';

type TaskDetailsUpdateBugOnProductionModel = {
    updateInitiated: EventCallable<boolean>;
};

export const createTaskBugOnProductionModel: TaskDetailsActionFactory<
    TaskDetailsUpdateBugOnProductionModel
> = ({ currentTaskValidated }) => {
    const updateTaskBugOnProductionMutation = createUpdateTaskBugOnProductionMutation();

    const updateInitiated = createEvent<boolean>();

    const updateTask = sample({
        clock: updateInitiated,
        source: currentTaskValidated,
        fn: (task, status) => pipe(task, TaskFullLens('isBugOnProduction').set(status)),
    });

    sample({
        clock: updateInitiated,
        source: currentTaskValidated,
        fn: (task, flag) => ({
            id: task.id,
            flag,
        }),
        target: updateTaskBugOnProductionMutation.start,
    });

    sample({
        clock: updateTaskBugOnProductionMutation.finished.failure,
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Не удалось изменить флаг',
            variant: 'error',
        }),
        target: enqueueSnackbarFx,
    });

    return {
        updateTask,
        updateInitiated,
        $isUpdating: updateTaskBugOnProductionMutation.$pending,
        refresh: updateTaskBugOnProductionMutation.finished.finally,
        abortRefresh: updateTaskBugOnProductionMutation.started,
    };
};
