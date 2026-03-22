import { sample } from 'effector';

import { concurrency } from '@farfetched/core';

import type { TaskStatusUpdateModel } from '~/store/task-actions/task-status-update';
import { createTaskStatusUpdateModel } from '~/store/task-actions/task-status-update';
import { ProjectPageSafeGate } from '~/store/view-specific/project';

import { createUpdateTaskStatusMutation } from '~/api/tasks/update';

import type { ProjectTasksActionFactory } from './shared';

type ProjectTaskStatusUpdateModel = TaskStatusUpdateModel;

export const createUpdateProjectTaskStatusModel: ProjectTasksActionFactory<
    ProjectTaskStatusUpdateModel
> = ({ kv }) => {
    const updateTaskStatusMutation = createUpdateTaskStatusMutation();
    concurrency(updateTaskStatusMutation, { strategy: 'TAKE_LATEST' });

    const projectTaskStatusUpdateModel = createTaskStatusUpdateModel({
        updateTaskStatusMutation,
        Gate: ProjectPageSafeGate.gate,
    });

    sample({
        clock: projectTaskStatusUpdateModel.closeStarted,
        fn: ({ update_children_status, ...params }) => ({
            ...params,
            updateSubtasksStatus: update_children_status,
        }),
        target: kv.updateTaskStatus,
    });

    return {
        refresh: updateTaskStatusMutation.finished.finally,
        abortRefresh: updateTaskStatusMutation.started,
        ...projectTaskStatusUpdateModel,
    };
};
