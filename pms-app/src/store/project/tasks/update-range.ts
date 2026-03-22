import { sample } from 'effector';

import type { TaskRangeUpdateModel } from '~/store/task-actions/task-range-update';
import { createTaskRangeUpdateModel } from '~/store/task-actions/task-range-update';

import { NullableISODateIso } from '~/utils/opaque/iso-date';

import type { DeepPatchParams } from './kv/patch';
import type { ProjectTasksActionFactory } from './shared';

type ProjectTaskRangeUpdateModel = {
    updateInitiated: TaskRangeUpdateModel['taskRangeUpdateInitiated'];
};

export const createProjectTaskRangeUpdateModel: ProjectTasksActionFactory<
    ProjectTaskRangeUpdateModel
> = ({ kv }) => {
    const taskRangeUpdateModel = createTaskRangeUpdateModel();

    sample({
        clock: taskRangeUpdateModel.taskRangeUpdateInitiated,
        fn: ({ taskId, startDate, dueDate }): DeepPatchParams => ({
            id: taskId,
            patch: {
                startDate: NullableISODateIso.to(startDate),
                dueDate: NullableISODateIso.to(dueDate),
            },
        }),
        target: kv.deepPatch,
    });
    return {
        updateInitiated: taskRangeUpdateModel.taskRangeUpdateInitiated,
        refresh: taskRangeUpdateModel.taskRangeUpdateFinishedFinally,
        abortRefresh: taskRangeUpdateModel.taskRangeUpdateStarted,
    };
};
