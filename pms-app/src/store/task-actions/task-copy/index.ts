import { createApi, createEvent, createStore, sample } from 'effector';

import { setDefault, setInModal } from '~/store/app-status';
import { enqueueSnackbarFx } from '~/store/shared/notistack';
import { navigateToTaskFx } from '~/store/shared/routing/task';

import type { CopyTaskInput } from '~/api/tasks/copy/base';
import { createCopyTaskMutation } from '~/api/tasks/copy/base';
import { errorTaskCopySnackbarPayload, successTaskCopySnackbarPayload } from '~/api/tasks/copy/lib';

export type CopyTaskPayload = Omit<CopyTaskInput, 'task_id'>;

export const createTaskCopyModel = () => {
    const copyTaskMutation = createCopyTaskMutation();

    const $originalTaskId = createStore<string | null>(null);
    const $isTaskCopyingInProgress = $originalTaskId.map(taskId => taskId !== null);

    const { copyingProcessStarted, copyingProcessFinished } = createApi($originalTaskId, {
        copyingProcessStarted: (_, taskId: string) => taskId,
        copyingProcessFinished: () => null,
    });

    sample({
        clock: copyingProcessStarted,
        target: setInModal,
    });

    const taskCopyConfirmed = createEvent<CopyTaskPayload>();

    sample({
        clock: taskCopyConfirmed,
        source: $originalTaskId,
        filter: Boolean,
        fn: (originalTaskId, payload): CopyTaskInput => ({
            ...payload,
            task_id: originalTaskId,
        }),
        target: copyTaskMutation.start,
    });

    sample({
        clock: copyTaskMutation.started,
        target: copyingProcessFinished,
    });

    sample({
        clock: copyingProcessFinished,
        target: setDefault,
    });

    sample({
        clock: copyTaskMutation.finished.success,
        fn: successTaskCopySnackbarPayload,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: copyTaskMutation.finished.failure,
        fn: errorTaskCopySnackbarPayload,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: copyTaskMutation.finished.success,
        fn: ({ result: { id } }) => id,
        target: navigateToTaskFx,
    });

    return {
        $originalTaskId,
        $isTaskCopyingInProgress,
        $pending: copyTaskMutation.$pending,

        copyingProcessStarted,
        copyingProcessFinished,
        taskCopyConfirmed,
        taskCopyStarted: copyTaskMutation.started,
        taskCopySucceed: copyTaskMutation.finished.success,
        taskCopyFinished: copyTaskMutation.finished.finally,
    };
};

export type TaskCopyModel = ReturnType<typeof createTaskCopyModel>;
