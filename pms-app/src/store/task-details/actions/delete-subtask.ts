import type { EventCallable } from 'effector';
import { createEvent, sample } from 'effector';

import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';

import { createDeleteTaskMutation } from '~/api/tasks/delete';

import { TaskFullLensNullable } from '~/types/task/TaskFull';

import {
    subtaskDeletionFailedSnackbarParams,
    subtaskDeletionSucceedSnackbarParams,
} from '~/utils/notifications/task/deletion';

import { enqueueSnackbarFx } from '../../shared/notistack';
import type { TaskDetailsActionFactory } from '../shared';

/** @public */
export type TaskDetailsDeleteSubtaskModel = {
    deleteInitiated: EventCallable<string>;
};

export const createTaskDetailsDeleteSubtaskModel: TaskDetailsActionFactory<
    TaskDetailsDeleteSubtaskModel
> = ({ currentTaskValidated }) => {
    const deleteSubtaskMutation = createDeleteTaskMutation();

    const deleteInitiated = createEvent<string>();

    sample({
        clock: deleteInitiated,
        fn: id => ({ id }),
        target: deleteSubtaskMutation.start,
    });

    const updateTask = sample({
        clock: deleteSubtaskMutation.finished.success,
        source: currentTaskValidated,
        fn: (task, { params: { id: subtaskId } }) =>
            pipe(
                task,
                TaskFullLensNullable('children', []).modify(
                    A.filter(subtask => subtask.id !== subtaskId),
                ),
            ),
    });

    sample({
        clock: deleteSubtaskMutation.finished.success,
        fn: subtaskDeletionSucceedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: deleteSubtaskMutation.finished.failure,
        fn: subtaskDeletionFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    return {
        updateTask,
        $isUpdating: deleteSubtaskMutation.$pending,

        refresh: deleteSubtaskMutation.finished.finally,
        abortRefresh: deleteSubtaskMutation.started,

        deleteInitiated,
    };
};
