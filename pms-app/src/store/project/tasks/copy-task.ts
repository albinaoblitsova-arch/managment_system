import type { ProjectTasksActionFactory } from '~/store/project/tasks/shared';
import type { TaskCopyModel } from '~/store/task-actions/task-copy';
import { createTaskCopyModel } from '~/store/task-actions/task-copy';

type ProjectTaskCopyModel = TaskCopyModel;

export const createProjectTaskCopyModel: ProjectTasksActionFactory<ProjectTaskCopyModel> = () => {
    const taskCopyModel = createTaskCopyModel();

    return {
        abortRefresh: taskCopyModel.taskCopyStarted,
        refresh: taskCopyModel.taskCopyFinished,
        ...taskCopyModel,
    };
};
