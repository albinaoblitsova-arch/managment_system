import type { TaskCopyModel } from '~/store/task-actions/task-copy';
import { createTaskCopyModel } from '~/store/task-actions/task-copy';
import type { TaskDetailsActionFactory } from '~/store/task-details/shared';

export const createCopyTaskActionModel: TaskDetailsActionFactory<TaskCopyModel> = () => {
    const taskCopyModel = createTaskCopyModel();

    return {
        abortRefresh: taskCopyModel.taskCopyStarted,
        refresh: taskCopyModel.taskCopyFinished,
        $isUpdating: taskCopyModel.$pending,
        ...taskCopyModel,
    };
};
