import { createEvent, sample } from 'effector';

import { constant, constFalse, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';
import type {
    TaskAssigneesUpdateModel,
    TaskAssigneesUpdateParams,
} from '~/store/task-actions/task-assignees-update';
import { createTaskAssigneesUpdateModel } from '~/store/task-actions/task-assignees-update';

import { AssigneesEq, TaskIndex } from '~/types/task/Task';

import type { DeepPatchParams } from './kv/patch';
import type { ProjectTasksActionFactory } from './shared';

const taskAssigneesUpdateSucceededSnackbarParams: EnqueueSnackbarFxParams = {
    message: 'Исполнители задачи успешно обновлены',
    variant: 'success',
};

const taskAssigneesUpdateFailedSnackbarParams: EnqueueSnackbarFxParams = {
    message: 'Не удалось назначить выбранных исполнителей',
    variant: 'error',
};

type ProjectTaskAssigneesUpdateModel = {
    updateInitiated: TaskAssigneesUpdateModel['taskAssigneesUpdateInitiated'];
};
export const createProjectTaskAssigneesUpdateModel: ProjectTasksActionFactory<
    ProjectTaskAssigneesUpdateModel
> = ({ kv }) => {
    const taskAssigneesUpdateModel = createTaskAssigneesUpdateModel();

    const taskAssigneesUpdateInitiated = createEvent<TaskAssigneesUpdateParams>();

    sample({
        clock: taskAssigneesUpdateInitiated,
        source: kv.$kv,
        filter: (tasks, { taskId, assignees }) =>
            pipe(
                tasks,
                TaskIndex.index(taskId).getOption,
                O.map(task => !AssigneesEq.equals(task.assignee, assignees)),
                O.getOrElse(constFalse),
            ),
        fn: (_, params) => params,
        target: taskAssigneesUpdateModel.taskAssigneesUpdateInitiated,
    });

    sample({
        clock: taskAssigneesUpdateModel.taskAssigneesUpdateInitiated,
        fn: ({ taskId, assignees }): DeepPatchParams => ({
            id: taskId,
            patch: { assignee: assignees },
        }),
        target: kv.deepPatch,
    });

    sample({
        clock: taskAssigneesUpdateModel.taskAssigneesUpdated,
        fn: constant(taskAssigneesUpdateSucceededSnackbarParams),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: taskAssigneesUpdateModel.taskAssigneesUpdateFailed,
        fn: constant(taskAssigneesUpdateFailedSnackbarParams),
        target: enqueueSnackbarFx,
    });

    return {
        updateInitiated: taskAssigneesUpdateInitiated,
        refresh: taskAssigneesUpdateModel.taskAssigneesUpdated,
        abortRefresh: taskAssigneesUpdateModel.taskAssigneesUpdateStarted,
    };
};
