import type { EventCallable } from 'effector';
import { createEvent, merge, sample } from 'effector';

import { constant, constFalse, constNull, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { or } from 'patronum';

import type { ShortUserInfo } from '~/api/user/contracts';

import type { Task } from '~/types/task/Task';
import { AssigneesEq, TaskIndex, TaskLens } from '~/types/task/Task';
import type { TaskFull } from '~/types/task/TaskFull';
import { TaskFullLens, TaskFullLensNullable } from '~/types/task/TaskFull';
import { TaskType } from '~/types/task/TaskType';

import type { EnqueueSnackbarFxParams } from '../../shared/notistack';
import { enqueueSnackbarFx } from '../../shared/notistack';
import type { TaskAssigneesUpdateParams } from '../../task-actions/task-assignees-update';
import { createTaskAssigneesUpdateModel } from '../../task-actions/task-assignees-update';
import type { TaskDetailsActionFactory } from '../shared';

type TaskAssigneesUpdateModel = {
    updateInitiated: EventCallable<ShortUserInfo[]>;
};

type SubtaskAssigneesUpdateModel = {
    updateInitiated: EventCallable<TaskAssigneesUpdateParams>;
};

type TaskDetailsUpdateAssigneesModel = {
    task: TaskAssigneesUpdateModel;
    subtask: SubtaskAssigneesUpdateModel;
};

export const createTaskDetailsUpdateAssigneesModel: TaskDetailsActionFactory<
    TaskDetailsUpdateAssigneesModel
> = ({ $currentTask, currentTaskValidated }) => {
    const updateTaskAssigneesModel = createTaskAssigneesUpdateModel();
    const updateSubtaskAssigneesModel = createTaskAssigneesUpdateModel();

    const updateTaskAssigneesInitiated = createEvent<ShortUserInfo[]>();
    const updateSubtaskAssigneesInitiated = createEvent<TaskAssigneesUpdateParams>();

    sample({
        clock: updateTaskAssigneesInitiated,
        source: $currentTask,
        filter: (currentTask, assignees): currentTask is TaskFull =>
            pipe(
                currentTask,
                O.fromNullable,
                O.map(
                    task =>
                        !AssigneesEq.equals(task.assignee, assignees) &&
                        task.type !== TaskType.Vacation,
                ),
                O.getOrElse(constFalse),
            ),
        fn: (task: TaskFull, assignees) => ({ assignees, taskId: task.id }),
        target: updateTaskAssigneesModel.taskAssigneesUpdateInitiated,
    });

    sample({
        clock: updateSubtaskAssigneesInitiated,
        source: $currentTask,
        filter: (currentTask, { taskId, assignees }) =>
            pipe(
                currentTask,
                O.fromNullable,
                O.map(TaskFullLensNullable('children', []).get),
                O.flatMap(TaskIndex.index(taskId).getOption),
                O.map(task => !AssigneesEq.equals(task.assignee, assignees)),
                O.getOrElse(constFalse),
            ),
        fn: (_, params) => params,
        target: updateSubtaskAssigneesModel.taskAssigneesUpdateInitiated,
    });

    const updateTaskOptimistically = sample({
        clock: updateTaskAssigneesModel.taskAssigneesUpdateInitiated,
        source: currentTaskValidated,
        fn: (task, { assignees }) => pipe(task, TaskFullLens('assignee').set(assignees)),
    });

    const updateSubtaskOptimistically = sample({
        clock: updateSubtaskAssigneesModel.taskAssigneesUpdateInitiated,
        source: currentTaskValidated,
        fn: (task, { assignees, taskId }) =>
            pipe(
                task,
                TaskFullLensNullable('children', []).get,
                TaskIndex.index(taskId).getOption,
                O.map(TaskLens('assignee').set(assignees)),
                O.getOrElseW(constNull),
            ),
    }).filter({ fn: (subtask: Task | null) => subtask !== null });

    sample({
        clock: [
            updateTaskAssigneesModel.taskAssigneesUpdated,
            updateSubtaskAssigneesModel.taskAssigneesUpdated,
        ],
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Исполнители задачи успешно обновлены',
            variant: 'success',
        }),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: [
            updateTaskAssigneesModel.taskAssigneesUpdateFailed,
            updateSubtaskAssigneesModel.taskAssigneesUpdateFailed,
        ],
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Не удалось обновить исполнителей задачи',
            variant: 'error',
        }),
        target: enqueueSnackbarFx,
    });

    return {
        task: { updateInitiated: updateTaskAssigneesInitiated },
        subtask: { updateInitiated: updateSubtaskAssigneesInitiated },

        updateTask: updateTaskOptimistically,
        updateSubtask: updateSubtaskOptimistically,

        refresh: merge([
            updateTaskAssigneesModel.taskAssigneesUpdateFinished,
            updateSubtaskAssigneesModel.taskAssigneesUpdateFinished,
        ]),
        abortRefresh: merge([
            updateTaskAssigneesModel.taskAssigneesUpdateStarted,
            updateSubtaskAssigneesModel.taskAssigneesUpdateStarted,
        ]),

        $isUpdating: or(
            updateTaskAssigneesModel.$isUpdating,
            updateSubtaskAssigneesModel.$isUpdating,
        ),
    };
};
