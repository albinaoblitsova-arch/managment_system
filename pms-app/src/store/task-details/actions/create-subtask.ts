import type { EventCallable, Store } from 'effector';
import { createEvent, createStore, merge, sample } from 'effector';

import * as A from 'fp-ts/Array';
import { constNull, flow, pipe } from 'fp-ts/function';

import { createDisclosure } from '~/store/shared/disclosure';
import type { FieldModel } from '~/store/shared/field';
import { createField } from '~/store/shared/field';
import { createTaskCreationModel } from '~/store/task-actions/task-creation';
import type { CreateTaskParams } from '~/store/task-actions/task-creation/lib';
import { taskClosed } from '~/store/view-specific/task';

import type { Task } from '~/types/task/Task';
import { TaskFullLensNullable } from '~/types/task/TaskFull';

import { emptyTaskStatus } from '~/utils/taskStatusUtils';

import type { TaskDetailsActionFactory } from '../shared';

/** @public */
export type TaskDetailsCreateSubtaskModel = {
    nameField: FieldModel<string>;

    creationStarted: EventCallable<void>;
    creationInitiated: EventCallable<void>;
    creationCanceled: EventCallable<void>;

    $isNameFieldVisible: Store<boolean>;
    $creatingTaskId: Store<string | null>;
};

export const createTaskDetailsCreateSubtaskModel: TaskDetailsActionFactory<
    TaskDetailsCreateSubtaskModel
> = ({ currentTaskValidated }) => {
    const taskCreationModel = createTaskCreationModel();

    const creationStarted = createEvent();
    const creationInitiated = createEvent();
    const creationCanceled = createEvent();

    const nameField = createField<string>('');
    const isNameFieldVisible = createDisclosure(false);

    const $creatingTaskId = createStore<string | null>(null);

    sample({
        clock: creationStarted,
        target: isNameFieldVisible.open,
    });

    sample({
        clock: sample({ clock: creationInitiated, source: nameField.$value }),
        source: currentTaskValidated,
        fn: (task, name): CreateTaskParams => ({
            name,
            status: task.allowedTaskStatuses.at(0) ?? emptyTaskStatus,
            project_id: task.project.id,
            parent_id: task.id,
            assignees: [],
            description: null,
            start_date: null,
            due_date: null,
            estimate: null,
            cf_number_initial_estimate: null,
        }),
        target: taskCreationModel.creationStarted,
    });

    sample({
        clock: [taskCreationModel.creationStarted, creationCanceled],
        target: [nameField.reinit, isNameFieldVisible.close],
    });

    // Очистка при закрытии задачи
    sample({
        clock: taskClosed,
        target: [nameField.reinit, isNameFieldVisible.close],
    });

    sample({
        clock: taskCreationModel.optimisticTaskGenerated,
        fn: ({ id }) => id,
        target: $creatingTaskId,
    });

    const taskCreationSucceed = sample({
        clock: taskCreationModel.creationSucceed,
        source: currentTaskValidated,
        fn: (task, subtask) => ({ task, subtask }),
    });

    sample({
        clock: taskCreationModel.creationFinally,
        fn: constNull,
        target: $creatingTaskId,
    });

    const updateTask = merge([
        sample({
            clock: taskCreationModel.optimisticTaskGenerated,
            source: currentTaskValidated,
            fn: (task, optimisticSubtask) =>
                pipe(
                    task,
                    TaskFullLensNullable('children', []).modify(A.append(optimisticSubtask)),
                ),
        }),
        sample({
            clock: taskCreationSucceed,
            source: taskCreationModel.optimisticTaskGenerated,
            fn: (creatingTask, { task, subtask }) =>
                pipe(
                    task,
                    TaskFullLensNullable('children', []).modify(
                        flow(
                            A.filter<Task>(({ id }) => id !== creatingTask.id),
                            A.append<Task>(subtask),
                        ),
                    ),
                ),
        }),
    ]);

    return {
        updateTask,

        $isUpdating: taskCreationModel.$isInProgress,

        refresh: taskCreationModel.creationFinally,
        abortRefresh: taskCreationModel.creationStarted,

        nameField,

        creationStarted,
        creationInitiated,
        creationCanceled,

        $isNameFieldVisible: isNameFieldVisible.$isOpen,
        $creatingTaskId,
    };
};
