import type { EventCallable, Store } from 'effector';
import { createApi, createEvent, createStore, sample } from 'effector';

import { constant, pipe } from 'fp-ts/function';

import type { UpdateTaskEstimateMutationParams } from '~/api/tasks/update';
import { createUpdateTaskEstimateMutation } from '~/api/tasks/update';

import { TaskFullLens } from '~/types/task/TaskFull';
import { TaskType } from '~/types/task/TaskType';

import type { EnqueueSnackbarFxParams } from '../../shared/notistack';
import { enqueueSnackbarFx } from '../../shared/notistack';
import type { TaskDetailsActionFactory } from '../shared';

/** @public */
export type TaskDetailsUpdateEstimateModel = {
    $isEditing: Store<boolean>;
    updateInitiated: EventCallable<number | null>;
    editStarted: EventCallable<void>;
    editEnded: EventCallable<void>;
};

export const createTaskDetailsUpdateEstimateModel: TaskDetailsActionFactory<
    TaskDetailsUpdateEstimateModel
> = ({ currentTaskValidated }) => {
    const updateTaskEstimateMutation = createUpdateTaskEstimateMutation();
    const updateInitiated = createEvent<number | null>();

    const $isEditing = createStore(false);
    const { editStarted, editEnded } = createApi($isEditing, {
        editStarted: () => true,
        editEnded: () => false,
    });

    const updateTask = sample({
        clock: updateInitiated,
        source: currentTaskValidated,
        fn: (task, estimate) => pipe(task, TaskFullLens('estimate').set(estimate)),
    });

    sample({
        clock: editEnded,
        source: currentTaskValidated,
        filter: task => task.type !== TaskType.Vacation,
        fn: (task): UpdateTaskEstimateMutationParams => ({
            id: task.id,
            estimate: task.estimate,
        }),
        target: updateTaskEstimateMutation.start,
    });

    sample({
        clock: updateTaskEstimateMutation.finished.failure,
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Не удалось обновить эстимейт таска',
            variant: 'error',
        }),
        target: enqueueSnackbarFx,
    });

    return {
        updateTask,

        refresh: updateTaskEstimateMutation.finished.finally,
        abortRefresh: updateTaskEstimateMutation.started,

        $isUpdating: updateTaskEstimateMutation.$pending,

        updateInitiated,
        $isEditing,
        editStarted,
        editEnded,
    };
};
