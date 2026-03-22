import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import type { TaskGroup } from './shared';

export type TaskMovedPayload = {
    taskId: string;
    fromGroup: string;
    toGroup: string;
    prevTaskId?: string;
    nextTaskId?: string;
};

type MoveTaskParams = {
    groupedTasks: TaskGroup[];
    taskMovedPayload: TaskMovedPayload;
};

export const moveTask = ({ groupedTasks, taskMovedPayload }: MoveTaskParams) => {
    const { taskId, fromGroup, toGroup, prevTaskId, nextTaskId } = taskMovedPayload;

    const fromGroupIndex = groupedTasks.findIndex(group => group.title === fromGroup);
    const toGroupIndex = groupedTasks.findIndex(group => group.title === toGroup);

    if (fromGroupIndex === -1 || toGroupIndex === -1) return groupedTasks;

    const byFromGroupIndex = groupedTasks[fromGroupIndex];

    if (byFromGroupIndex === undefined) return groupedTasks;
    const taskIndex = byFromGroupIndex.tasks.findIndex(task => task.id === taskId);
    if (taskIndex === -1) return groupedTasks;

    const movedTask = byFromGroupIndex.tasks[taskIndex];

    if (movedTask === undefined) return groupedTasks;

    const byToGroupIndex = groupedTasks[toGroupIndex];

    if (byToGroupIndex === undefined) return groupedTasks;
    let insertIndex: number;
    const targetTasks = byToGroupIndex.tasks;

    if (fromGroup !== toGroup) {
        // При перемещении между группами всегда в начало
        insertIndex = 0;
    } else {
        if (prevTaskId === undefined && nextTaskId === undefined) {
            insertIndex = targetTasks.length;
        } else if (prevTaskId === undefined) {
            const nextIndex = targetTasks.findIndex(t => t.id === nextTaskId);
            insertIndex = nextIndex !== -1 ? nextIndex : 0;
        } else if (nextTaskId === undefined) {
            const prevIndex = targetTasks.findIndex(t => t.id === prevTaskId);
            insertIndex = prevIndex !== -1 ? prevIndex + 1 : targetTasks.length;
        } else {
            const prevIndex = targetTasks.findIndex(t => t.id === prevTaskId);
            insertIndex = prevIndex !== -1 ? prevIndex + 1 : targetTasks.length;
        }
    }

    return pipe(
        groupedTasks,
        A.updateAt(fromGroupIndex, {
            ...byFromGroupIndex,
            tasks: byFromGroupIndex.tasks.filter(task => task.id !== taskId),
        }),
        O.flatMap((groupedTasksWithRemovedMovedTask: TaskGroup[]) => {
            const targetGroup = groupedTasksWithRemovedMovedTask[toGroupIndex];

            if (targetGroup === undefined) return O.none;

            return pipe(
                groupedTasksWithRemovedMovedTask,
                A.updateAt(toGroupIndex, {
                    ...targetGroup,
                    tasks: [
                        ...targetGroup.tasks.slice(0, insertIndex),
                        { ...movedTask },
                        ...targetGroup.tasks.slice(insertIndex),
                    ],
                }),
            );
        }),
        O.getOrElse(() => groupedTasks),
    );
};
