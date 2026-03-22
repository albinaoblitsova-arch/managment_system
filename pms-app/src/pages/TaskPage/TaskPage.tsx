import { useUnit } from 'effector-react';

import { taskDetailsModel } from '~/store/task-details';
import { $isTaskOpened } from '~/store/view-specific/task';

import { TaskMoveModal } from '~/components/TaskMoveModal';
import { CopyTaskDialog } from '~/components/TaskScreen/CopyTaskDialog/CopyTaskDialog';

import { TaskModal } from './TaskModal';

const moveTaskModel = taskDetailsModel.actions.moveToOtherList.task;
const moveSubtaskModel = taskDetailsModel.actions.moveToOtherList.subtask;
const copyTaskModel = taskDetailsModel.actions.copyTask;

export const TaskPage = () => {
    const { isTaskOpened } = useUnit({
        isTaskOpened: $isTaskOpened,
    });

    if (!isTaskOpened) {
        return null;
    }

    return (
        <>
            <TaskModal />
            <TaskMoveModal model={moveTaskModel} />
            <TaskMoveModal model={moveSubtaskModel} />
            <CopyTaskDialog copyTaskModel={copyTaskModel} />
        </>
    );
};
