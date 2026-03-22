import { createEvent, sample } from 'effector';

import { concurrency } from '@farfetched/core';

import { enqueueSnackbarFx } from '~/store/shared/notistack';

import { createUpdateTaskRangeMutation } from '~/api/tasks/update';

import { NullableISODateIso } from '~/utils/opaque/iso-date';

import { deadlineUpdateFailedSnackbarParams, deadlineUpdateSucceedSnackbarParams } from './lib';

type TaskRangeUpdateInitiatedParams = {
    taskId: string;
    startDate: Date | null;
    dueDate: Date | null;
};

export const createTaskRangeUpdateModel = () => {
    const taskRangeUpdateInitiated = createEvent<TaskRangeUpdateInitiatedParams>();
    const updateTaskRangeMutation = createUpdateTaskRangeMutation();
    concurrency(updateTaskRangeMutation, { strategy: 'TAKE_LATEST' });

    sample({
        clock: taskRangeUpdateInitiated,
        fn: ({ taskId, startDate, dueDate }) => ({
            id: taskId,
            start_date: NullableISODateIso.to(startDate),
            due_date: NullableISODateIso.to(dueDate),
        }),
        target: updateTaskRangeMutation.start,
    });

    sample({
        clock: updateTaskRangeMutation.finished.success,
        fn: deadlineUpdateSucceedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: updateTaskRangeMutation.finished.failure,
        fn: deadlineUpdateFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    return {
        $isUpdating: updateTaskRangeMutation.$pending,

        taskRangeUpdateInitiated,
        taskRangeUpdateStarted: updateTaskRangeMutation.started,
        taskRangeUpdateSucceed: updateTaskRangeMutation.finished.success,
        taskRangeUpdateFinishedFinally: updateTaskRangeMutation.finished.finally,
    };
};

export type TaskRangeUpdateModel = ReturnType<typeof createTaskRangeUpdateModel>;
