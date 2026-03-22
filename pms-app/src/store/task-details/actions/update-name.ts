import type { Event } from 'effector';
import { createApi, createEvent, createStore, merge, sample } from 'effector';

import { constant, constFalse, constNull, constTrue, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { or } from 'patronum';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';
import type { TaskItemNameUpdateModel } from '~/store/task-actions/task-name-update';
import { createTaskItemNameUpdateModel } from '~/store/task-actions/task-name-update';

import { createUpdateTaskNameMutation } from '~/api/tasks/update';

import type { Task } from '~/types/task/Task';
import { TaskIndex, TaskLens } from '~/types/task/Task';
import type { TaskFull } from '~/types/task/TaskFull';
import { TaskFullLens, TaskFullLensNullable } from '~/types/task/TaskFull';

import type { TaskDetailsActionFactory } from '../shared';

const createParentTaskUpdateNameModel = (currentTaskValidated: Event<TaskFull>) => {
    const $isEditing = createStore<boolean>(false);

    const { startEditing, endEditing } = createApi($isEditing, {
        startEditing: constTrue,
        endEditing: constFalse,
    });
    const $draft = createStore<string>('');

    const { draftUpdated } = createApi($draft, {
        draftUpdated: (_, newDraft: string) => newDraft,
    });

    const draftUpdateSubmitted = createEvent();

    sample({
        clock: draftUpdateSubmitted,
        target: endEditing,
    });

    const draftUpdateValidated = sample({
        clock: sample({
            clock: draftUpdateSubmitted,
            source: $draft,
        }),
        source: currentTaskValidated,
        filter: (currentTask, name) => currentTask.name !== name,
        fn: (task, name) => ({ task, name }),
    });

    sample({
        clock: currentTaskValidated,
        fn: task => task.name,
        target: $draft,
    });

    return {
        $draft,
        draftUpdated,
        draftUpdateSubmitted,
        draftUpdateValidated,
        $isEditing,
        startEditing,
        endEditing,
    };
};

type ParentTaskUpdateNameModel = ReturnType<typeof createParentTaskUpdateNameModel>;

type TaskDetailsUpdateNameModel = {
    task: Omit<ParentTaskUpdateNameModel, 'draftUpdateValidated'>;
    subtask: TaskItemNameUpdateModel;
};

export const createTaskDetailsUpdateNameModel: TaskDetailsActionFactory<
    TaskDetailsUpdateNameModel
> = ({ currentTaskValidated }) => {
    const updateTaskNameMutation = createUpdateTaskNameMutation();
    const updateSubtaskNameMutation = createUpdateTaskNameMutation();

    const updateTaskNameModel = createParentTaskUpdateNameModel(currentTaskValidated);
    const subtaskNameUpdateModel = createTaskItemNameUpdateModel();

    sample({
        clock: subtaskNameUpdateModel.taskNameChangeSubmitted,
        target: updateSubtaskNameMutation.start,
    });

    sample({
        clock: updateTaskNameModel.draftUpdateValidated,
        fn: ({ task, name }) => ({ id: task.id, name }),
        target: updateTaskNameMutation.start,
    });

    const taskUpdated = sample({
        clock: updateTaskNameModel.draftUpdateValidated,
        fn: ({ task, name }) => pipe(task, TaskFullLens('name').set(name)),
    });

    const subtaskUpdated = sample({
        clock: subtaskNameUpdateModel.taskNameChangeSubmitted,
        source: currentTaskValidated,
        fn: (task, { id, name }) =>
            pipe(
                task,
                TaskFullLensNullable('children', []).get,
                TaskIndex.index(id).getOption,
                O.map(TaskLens('name').set(name)),
                O.getOrElseW(constNull),
            ),
    }).filter({ fn: (subtask: Task | null) => subtask !== null });

    sample({
        clock: [
            updateTaskNameMutation.finished.success,
            updateSubtaskNameMutation.finished.success,
        ],
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Название задачи успешно обновлено',
            variant: 'success',
        }),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: [
            updateTaskNameMutation.finished.failure,
            updateSubtaskNameMutation.finished.failure,
        ],
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Не удалось обновить название задачи',
            variant: 'error',
        }),
        target: enqueueSnackbarFx,
    });

    return {
        task: updateTaskNameModel,
        subtask: subtaskNameUpdateModel,

        updateTask: taskUpdated,
        updateSubtask: subtaskUpdated,

        refresh: merge([
            updateTaskNameMutation.finished.finally,
            updateSubtaskNameMutation.finished.finally,
        ]),
        abortRefresh: merge([updateTaskNameMutation.started, updateSubtaskNameMutation.started]),

        $isUpdating: or(updateTaskNameMutation.$pending, updateSubtaskNameMutation.$pending),
    };
};
