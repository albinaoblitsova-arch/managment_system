import type { EventCallable } from 'effector';
import { createEvent, merge, sample } from 'effector';

import * as A from 'fp-ts/Array';
import * as B from 'fp-ts/boolean';
import { constant, constNull, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { or } from 'patronum';

import type {
    TaskStatusUpdateInitiatedPayload,
    TaskStatusUpdateModel,
} from '~/store/task-actions/task-status-update';
import { createTaskStatusUpdateModel } from '~/store/task-actions/task-status-update';
import { TaskPageGate } from '~/store/view-specific/task';

import { createUpdateTaskStatusMutation } from '~/api/tasks/update';
import { createUpdateVacationStatusMutation } from '~/api/vacations';

import type { Task } from '~/types/task/Task';
import { TaskIndex, TaskLens } from '~/types/task/Task';
import type { TaskFull } from '~/types/task/TaskFull';
import { TaskFullLens, TaskFullLensNullable } from '~/types/task/TaskFull';
import type { TaskStatusNew } from '~/types/task/TaskStatus';
import { BackendStatusClosed } from '~/types/task/TaskStatus';
import { TaskType } from '~/types/task/TaskType';

import type { TaskDetailsActionFactory } from '../shared';

type TaskDetailsUpdateStatusModel = {
    task: Omit<TaskStatusUpdateModel, 'updateInitiated'> & {
        updateInitiated: EventCallable<TaskStatusNew>;
    };
    subtask: TaskStatusUpdateModel;
};

const combineTaskStatusUpdatePayload = (
    task: TaskFull,
    status: TaskStatusNew,
): TaskStatusUpdateInitiatedPayload => {
    const subtasks = task.children;
    const isFullyClosed = subtasks?.every(subtask => subtask.status.name === BackendStatusClosed);

    return {
        taskId: task.id,
        status,
        currentStatus: task.status,
        isMilestone: task.isMilestone,
        isFullyClosed,
    };
};

export const createTaskDetailsUpdateStatusModel: TaskDetailsActionFactory<
    TaskDetailsUpdateStatusModel
> = ({ currentTaskValidated }) => {
    const updateTaskStatusMutation = createUpdateTaskStatusMutation();
    const updateSubtaskStatusMutation = createUpdateTaskStatusMutation();
    const vacationUpdateStatusMutation = createUpdateVacationStatusMutation();

    const regularTaskStatusModel = createTaskStatusUpdateModel({
        updateTaskStatusMutation,
        Gate: TaskPageGate,
    });

    const subtaskUpdateStatusModel = createTaskStatusUpdateModel({
        updateTaskStatusMutation: updateSubtaskStatusMutation,
        Gate: TaskPageGate,
    });

    const updateTaskStatusInitiated = createEvent<TaskStatusNew>();

    sample({
        clock: updateTaskStatusInitiated,
        source: currentTaskValidated,
        filter: task => task.type !== TaskType.Vacation,
        fn: combineTaskStatusUpdatePayload,
        target: regularTaskStatusModel.updateInitiated,
    });

    sample({
        clock: updateTaskStatusInitiated,
        source: currentTaskValidated,
        filter: task => task.type === TaskType.Vacation,
        fn: (task, status) => ({
            id: task.id,
            status: status.name,
        }),
        target: vacationUpdateStatusMutation.start,
    });

    const taskUpdated = merge([
        sample({
            clock: regularTaskStatusModel.closeStarted,
            source: currentTaskValidated,
            fn: (task, payload) =>
                pipe(
                    task,
                    TaskFullLens('status').set(payload.status),
                    TaskFullLensNullable('children', []).modify(children =>
                        pipe(
                            payload.update_children_status,
                            B.fold(constant(children), () =>
                                pipe(children, A.map(TaskLens('status').set(payload.status))),
                            ),
                        ),
                    ),
                ),
        }),
        sample({
            clock: vacationUpdateStatusMutation.finished.success,
            fn: ({ result }) => result,
        }),
    ]);

    const subtaskUpdated = sample({
        clock: subtaskUpdateStatusModel.closeStarted,
        source: currentTaskValidated,
        filter: task => task.type !== TaskType.Vacation,
        fn: (task, { id, status }) =>
            pipe(
                task,
                TaskFullLensNullable('children', []).get,
                TaskIndex.index(id).getOption,
                O.map(TaskLens('status').set(status)),
                O.getOrElseW(constNull),
            ),
    }).filter({ fn: (subtask: Task | null) => subtask !== null });

    return {
        task: { ...regularTaskStatusModel, updateInitiated: updateTaskStatusInitiated },
        subtask: subtaskUpdateStatusModel,

        updateTask: taskUpdated,
        updateSubtask: subtaskUpdated,

        refresh: merge([
            updateTaskStatusMutation.finished.finally,
            updateSubtaskStatusMutation.finished.finally,
            vacationUpdateStatusMutation.finished.finally,
        ]),
        abortRefresh: merge([
            updateTaskStatusMutation.started,
            updateSubtaskStatusMutation.started,
            vacationUpdateStatusMutation.started,
        ]),

        $isUpdating: or(
            updateTaskStatusMutation.$pending,
            updateSubtaskStatusMutation.$pending,
            vacationUpdateStatusMutation.$pending,
        ),
    };
};
