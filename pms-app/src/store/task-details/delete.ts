import type { Event } from 'effector';
import { createEvent, sample } from 'effector';

import { enqueueSnackbarFx } from '~/store/shared/notistack';

import { createDeleteTaskMutation } from '~/api/tasks/delete';

import type { TaskFull } from '~/types/task/TaskFull';

import {
    foldDeletionFailedSnackbarParams,
    foldDeletionSuccessSnackbarParams,
} from '~/utils/notifications/task/deletion';

import { createDisclosure } from '../shared/disclosure';
import { taskClosed } from '../view-specific/task';

/** @public */
export type CreateTaskDetailsDeleteTaskModelParams = {
    currentTaskValidated: Event<TaskFull>;
};

export const createTaskDetailsDeleteTaskModel = ({
    currentTaskValidated,
}: CreateTaskDetailsDeleteTaskModelParams) => {
    const deleteTaskMutation = createDeleteTaskMutation();

    const deleteModal = createDisclosure();

    const deleteStarted = deleteModal.open;
    const deleteInitiated = createEvent();
    const deleteCanceled = deleteModal.close;

    sample({
        clock: deleteInitiated,
        source: currentTaskValidated,
        fn: ({ id }) => ({ id }),
        target: deleteTaskMutation.start,
    });

    sample({
        clock: deleteTaskMutation.finished.success,
        target: [taskClosed, deleteModal.close],
    });

    sample({
        clock: deleteTaskMutation.finished.success,
        source: currentTaskValidated,
        fn: ({ parent }) => foldDeletionSuccessSnackbarParams(parent !== null),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: deleteTaskMutation.finished.failure,
        source: currentTaskValidated,
        fn: ({ parent }) => foldDeletionFailedSnackbarParams(parent !== null),
        target: enqueueSnackbarFx,
    });

    return {
        deleteStarted,
        deleteInitiated,
        deleteCanceled,
        $isDeleteModalOpen: deleteModal.$isOpen,
    };
};

export type TaskDetailsDeleteTaskModel = ReturnType<typeof createTaskDetailsDeleteTaskModel>;
