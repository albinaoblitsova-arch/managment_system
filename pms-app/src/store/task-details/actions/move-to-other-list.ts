import { merge, sample } from 'effector';

import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';

import { or } from 'patronum';

import type { TaskMoveToOtherProjectModel } from '~/store/task-actions/task-move-to-other-project';
import { createTaskMoveToOtherProjectModel } from '~/store/task-actions/task-move-to-other-project';

import { TaskFullLensNullable } from '~/types/task/TaskFull';

import type { TaskDetailsActionFactory } from '../shared';

type TaskDetailsMoveToOtherListModel = {
    task: TaskMoveToOtherProjectModel;
    subtask: TaskMoveToOtherProjectModel;
};

export const createTaskDetailsMoveToOtherListModel: TaskDetailsActionFactory<
    TaskDetailsMoveToOtherListModel
> = ({ currentTaskValidated }) => {
    const taskMoveToOtherProjectModel = createTaskMoveToOtherProjectModel();
    const subtaskMoveToOtherProjectModel = createTaskMoveToOtherProjectModel();

    const updateTask = merge([
        sample({
            clock: taskMoveToOtherProjectModel.taskMoveSucceed,
            fn: ({ result }) => result,
        }),
        sample({
            clock: subtaskMoveToOtherProjectModel.taskMoveSucceed,
            source: currentTaskValidated,
            fn: (currentTask, { result }) =>
                pipe(
                    currentTask,
                    TaskFullLensNullable('children', []).modify(
                        A.filter(subtask => subtask.id !== result.id),
                    ),
                ),
        }),
    ]);

    return {
        updateTask,

        $isUpdating: or(
            taskMoveToOtherProjectModel.$pending,
            subtaskMoveToOtherProjectModel.$pending,
        ),

        refresh: merge([
            taskMoveToOtherProjectModel.taskMoveFinished,
            subtaskMoveToOtherProjectModel.taskMoveFinished,
        ]),
        abortRefresh: merge([
            taskMoveToOtherProjectModel.taskMoveStarted,
            subtaskMoveToOtherProjectModel.taskMoveStarted,
        ]),

        task: taskMoveToOtherProjectModel,
        subtask: subtaskMoveToOtherProjectModel,
    };
};
