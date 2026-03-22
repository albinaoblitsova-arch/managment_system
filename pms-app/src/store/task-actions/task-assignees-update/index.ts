import { createEvent, merge, sample } from 'effector';

import { debounce } from 'patronum';

import type { SetTaskAssigneesMutationParams } from '~/api/tasks/assignees';
import { createSetTaskAssigneesMutation } from '~/api/tasks/assignees';
import type { ShortUserInfo } from '~/api/user/contracts';

export type TaskAssigneesUpdateParams = {
    taskId: string;
    assignees: ShortUserInfo[];
};

export const createTaskAssigneesUpdateModel = () => {
    const updateTaskAssigneesMutation = createSetTaskAssigneesMutation();

    const taskAssigneesUpdateInitiated = createEvent<TaskAssigneesUpdateParams>();

    const taskAssigneesUpdateStarted = debounce({
        source: taskAssigneesUpdateInitiated,
        timeout: 500,
    });

    sample({
        clock: taskAssigneesUpdateInitiated,
        fn: ({ taskId, assignees }): SetTaskAssigneesMutationParams => ({
            task_id: taskId,
            user_ids: assignees.map(assignee => assignee.id),
        }),
        target: updateTaskAssigneesMutation.start,
    });

    const taskAssigneesUpdated = sample({
        clock: updateTaskAssigneesMutation.finished.success,
        fn: ({ result }) => result.assignees,
    });

    const taskAssigneesUpdateFailed = updateTaskAssigneesMutation.finished.failure;

    const taskAssigneesUpdateFinished = merge([taskAssigneesUpdateFailed, taskAssigneesUpdated]);

    return {
        updateTaskAssigneesMutation,
        taskAssigneesUpdateInitiated,
        taskAssigneesUpdated,
        taskAssigneesUpdateFailed,
        taskAssigneesUpdateStarted,
        taskAssigneesUpdateFinished,
        $isUpdating: updateTaskAssigneesMutation.$pending,
    };
};

export type TaskAssigneesUpdateModel = ReturnType<typeof createTaskAssigneesUpdateModel>;
