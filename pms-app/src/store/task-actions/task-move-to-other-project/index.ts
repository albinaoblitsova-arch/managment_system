import { combine, createApi, createEvent, createStore, sample } from 'effector';

import { constant, constNull, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { setDefault, setInModal } from '~/store/app-status';
import { createProjectsSearchModel } from '~/store/projects/search';
import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';

import { createMoveTaskToOtherProjectMutation } from '~/api/tasks/update';

type MovingTask = {
    taskName: string;
    taskId: string;
};

export const createTaskMoveToOtherProjectModel = () => {
    const moveTaskToOtherProjectMutation = createMoveTaskToOtherProjectMutation();

    const projectsSearchModel = createProjectsSearchModel();

    const $movingTask = createStore<MovingTask | null>(null);
    const $isTaskMovingInProgress = $movingTask.map(task => task !== null);

    const { movingProcessStarted, movingProcessFinished } = createApi($movingTask, {
        movingProcessStarted: (_, task: MovingTask) => task,
        movingProcessFinished: () => null,
    });

    const $movePayload = combine(
        { movingTask: $movingTask, targetProject: projectsSearchModel.$selectedProject },
        ({ movingTask, targetProject }) =>
            pipe(
                O.Do,
                O.bind('id', () =>
                    pipe(
                        movingTask,
                        O.fromNullable,
                        O.map(task => task.taskId),
                    ),
                ),
                O.bind('project_id', () =>
                    pipe(
                        targetProject,
                        O.fromNullable,
                        O.map(project => project.id),
                    ),
                ),
                O.getOrElseW(constNull),
            ),
    );

    sample({
        clock: movingProcessStarted,
        target: setInModal,
    });

    const taskMoveConfirmed = createEvent();

    sample({
        clock: taskMoveConfirmed,
        source: $movePayload,
        filter: Boolean,
        target: moveTaskToOtherProjectMutation.start,
    });

    sample({
        clock: moveTaskToOtherProjectMutation.started,
        target: movingProcessFinished,
    });

    sample({
        clock: movingProcessFinished,
        target: [setDefault, projectsSearchModel.reinit],
    });

    sample({
        clock: moveTaskToOtherProjectMutation.finished.success,
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Задача успешно перемещена',
            variant: 'success',
        }),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: moveTaskToOtherProjectMutation.finished.failure,
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Ошибка при перемещении задачи',
            variant: 'error',
        }),
        target: enqueueSnackbarFx,
    });

    return {
        projectsSearchModel,

        $movingTask,
        $isTaskMovingInProgress,
        $pending: moveTaskToOtherProjectMutation.$pending,

        movingProcessStarted,
        movingProcessFinished,
        taskMoveConfirmed,
        taskMoveStarted: moveTaskToOtherProjectMutation.started,
        taskMoveSucceed: moveTaskToOtherProjectMutation.finished.success,
        taskMoveFinished: moveTaskToOtherProjectMutation.finished.finally,
    };
};

export type TaskMoveToOtherProjectModel = ReturnType<typeof createTaskMoveToOtherProjectModel>;
