import { sample } from 'effector';

import type { TaskMoveToOtherProjectModel } from '~/store/task-actions/task-move-to-other-project';
import { createTaskMoveToOtherProjectModel } from '~/store/task-actions/task-move-to-other-project';

import type { ProjectTasksActionFactory } from './shared';

type ProjectTaskMoveToOtherListModel = TaskMoveToOtherProjectModel;

export const createProjectTaskMoveToOtherListModel: ProjectTasksActionFactory<
    ProjectTaskMoveToOtherListModel
> = ({ kv }) => {
    const taskMoveToOtherListModel = createTaskMoveToOtherProjectModel();

    sample({
        clock: taskMoveToOtherListModel.taskMoveStarted,
        fn: ({ params }) => ({ id: params.id }),
        target: kv.deepDelete,
    });

    return {
        refresh: taskMoveToOtherListModel.taskMoveFinished,
        abortRefresh: taskMoveToOtherListModel.taskMoveStarted,
        ...taskMoveToOtherListModel,
    };
};
