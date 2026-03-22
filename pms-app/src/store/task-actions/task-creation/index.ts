import { createEvent, merge, sample } from 'effector';

import { constant, pipe } from 'fp-ts/function';
import * as S from 'fp-ts-std/Struct';

import { concurrency } from '@farfetched/core';
import { or } from 'patronum';

import { enqueueSnackbarFx } from '~/store/shared/notistack';

import { createSetTaskAssigneesMutation } from '~/api/tasks/assignees';
import { createCreateTaskMutation } from '~/api/tasks/create';
import type { CreateTaskInput } from '~/api/tasks/create/lib';

import { TaskFullLens } from '~/types/task/TaskFull';

import type { CreateTaskParams } from './lib';
import {
    createOptimisticTask,
    taskAssigneesFailedSnackbarParams,
    taskCreationFailedSnackbarParams,
    taskCreationSucceedSnackbarParams,
} from './lib';

export const createTaskCreationModel = () => {
    const createTaskMutation = createCreateTaskMutation();
    const setTaskAssigneesMutation = createSetTaskAssigneesMutation();
    concurrency(createTaskMutation, { strategy: 'TAKE_FIRST' });
    concurrency(setTaskAssigneesMutation, { strategy: 'TAKE_FIRST' });

    const creationStarted = createEvent<CreateTaskParams>();

    sample({
        clock: creationStarted,
        fn: (params): CreateTaskInput =>
            pipe(params, S.omit(['assignees', 'status']), S.merge({ status: params.status.name })),
        target: createTaskMutation.start,
    });

    const optimisticTaskGenerated = sample({ clock: creationStarted, fn: createOptimisticTask });

    const taskCreationSucceedWithParams = sample({
        clock: createTaskMutation.finished.success,
        source: creationStarted,
        fn: (params, { result }) => ({ params, result }),
    });

    sample({
        clock: taskCreationSucceedWithParams,
        filter: ({ params: { assignees } }) => assignees.length > 0,
        fn: ({ params: { assignees }, result }) => ({
            task_id: result.id,
            user_ids: assignees.map(assignee => assignee.id),
        }),
        target: setTaskAssigneesMutation.start,
    });

    sample({
        clock: createTaskMutation.finished.failure,
        fn: constant(taskCreationFailedSnackbarParams),
        target: enqueueSnackbarFx,
    });

    const createdTaskAppliedWithoutAssignees = sample({
        clock: [
            setTaskAssigneesMutation.finished.failure,
            sample({
                clock: taskCreationSucceedWithParams,
                filter: ({ params: { assignees } }) => assignees.length === 0,
            }),
        ],
        source: createTaskMutation.finished.success,
        fn: ({ result }) => result,
    });

    const creationSucceed = merge([
        createdTaskAppliedWithoutAssignees,
        sample({
            clock: setTaskAssigneesMutation.finished.success,
            source: createTaskMutation.finished.success,
            fn: ({ result }, { result: { assignees } }) =>
                pipe(result, TaskFullLens('assignee').set(assignees)),
        }),
    ]);

    const creationFailed = merge([
        createTaskMutation.finished.failure,
        setTaskAssigneesMutation.finished.failure,
    ]);

    sample({
        clock: creationSucceed,
        fn: constant(taskCreationSucceedSnackbarParams),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: setTaskAssigneesMutation.finished.failure,
        fn: constant(taskAssigneesFailedSnackbarParams),
        target: enqueueSnackbarFx,
    });

    return {
        $isInProgress: or(createTaskMutation.$pending, setTaskAssigneesMutation.$pending),

        creationStarted,
        optimisticTaskGenerated,
        creationFailed,
        creationSucceed,
        creationFinally: merge([creationFailed, creationSucceed]),
    };
};
