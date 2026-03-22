import { sample } from 'effector';

import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';
import type { TaskItemNameUpdateModel } from '~/store/task-actions/task-name-update';
import { createTaskItemNameUpdateModel } from '~/store/task-actions/task-name-update';

import type { UpdateTaskNameMutationParams } from '~/api/tasks/update';
import { createUpdateTaskNameMutation } from '~/api/tasks/update';

import type { ProjectTasksActionFactory } from './shared';

type ProjectTaskNameUpdateModel = TaskItemNameUpdateModel;

export const createProjectTaskNameUpdateModel: ProjectTasksActionFactory<
    ProjectTaskNameUpdateModel
> = ({ kv }) => {
    const updateTaskNameMutation = createUpdateTaskNameMutation();

    const updateTaskNameModel = createTaskItemNameUpdateModel();

    sample({
        clock: updateTaskNameModel.taskNameChangeSubmitted,
        fn: ({ id, name }) => ({ id, patch: { name } }),
        target: kv.deepPatch,
    });

    sample({
        clock: updateTaskNameModel.taskNameChangeSubmitted,
        fn: ({ id, name }): UpdateTaskNameMutationParams => ({
            id,
            name,
        }),
        target: updateTaskNameMutation.start,
    });

    sample({
        clock: updateTaskNameMutation.finished.success,
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Название задачи успешно обновлено',
            variant: 'success',
        }),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: updateTaskNameMutation.finished.failure,
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Ошибка при обновлении названия задачи',
            variant: 'error',
        }),
        target: enqueueSnackbarFx,
    });

    return {
        refresh: updateTaskNameMutation.finished.success,
        abortRefresh: updateTaskNameMutation.started,
        ...updateTaskNameModel,
    };
};
